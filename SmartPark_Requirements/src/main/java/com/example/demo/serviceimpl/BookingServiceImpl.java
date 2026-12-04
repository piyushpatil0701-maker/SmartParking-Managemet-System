
package com.example.demo.serviceimpl;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.dto.BookingRequestDto;
import com.example.demo.dto.BookingResponseDto;
import com.example.demo.dto.Mapper;
import com.example.demo.entity.Booking;
import com.example.demo.entity.EventLog;
import com.example.demo.entity.ParkingSlot;
import com.example.demo.entity.Users;
import com.example.demo.entity.Vehicles;
import com.example.demo.enums.BookingStatus;
import com.example.demo.enums.EventType;
import com.example.demo.enums.PaymentStatus;
import com.example.demo.enums.SlotStatus;
import com.example.demo.exceptions.BadRequestException;
import com.example.demo.exceptions.ResourceNotFoundException;
import com.example.demo.repo.BookingRepository;
import com.example.demo.repo.EventLogRepository;
import com.example.demo.repo.ParkingSlotRepository;
import com.example.demo.repo.UserRepository;
import com.example.demo.repo.VehicleRepository;
import com.example.demo.service.BookingService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class BookingServiceImpl implements BookingService {

	private final BookingRepository bookingRepository;
	private final ParkingSlotRepository parkingSlotRepository;
	private final VehicleRepository vehicleRepository;
	private final UserRepository userRepository;
	private final EventLogRepository eventLogRepository;
	private final Mapper smartParkMapper;

	private static final List<BookingStatus> ACTIVE_STATUSES = List.of(BookingStatus.RESERVED, BookingStatus.ACTIVE,
			BookingStatus.OVERSTAY);

	@Override
	public BookingResponseDto createBooking(BookingRequestDto dto) {

		// Find and lock parking slot
		ParkingSlot slot = parkingSlotRepository.lockById(dto.getSlotId())
				.orElseThrow(() -> new ResourceNotFoundException("Parking slot not found with id: " + dto.getSlotId()));

		if (slot.getSlotStatus() != SlotStatus.AVAILABLE) {
			throw new BadRequestException("Parking slot is not available");
		}

		// Find user
		Users user = userRepository.findById(dto.getUserId())
				.orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + dto.getUserId()));

		// Find vehicle
		Vehicles vehicle = vehicleRepository.findById(dto.getVehicleId())
				.orElseThrow(() -> new ResourceNotFoundException("Vehicle not found with id: " + dto.getVehicleId()));

		// Verify vehicle belongs to requested user
		if (vehicle.getOwner() == null || !vehicle.getOwner().getId().equals(user.getId())) {
			throw new BadRequestException("Vehicle does not belong to the selected user");
		}

		// Check overlapping bookings
		boolean overlapping = bookingRepository.existsOverlap(slot.getId(), dto.getStartTime(), dto.getEndTime(),
				ACTIVE_STATUSES);

		if (overlapping) {
			throw new BadRequestException("Parking slot is already booked for this time period");
		}

		// Calculate provisional base price
		BigDecimal quotedPrice = calculateBasePrice(slot.getBaseRatePerHour(), dto.getStartTime(), dto.getEndTime());

		// Create booking
		Booking booking = new Booking();

		booking.setBookingCode("SP-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());

		booking.setParkingSlot(slot);
		booking.setVehicle(vehicle);
		booking.setUser(user);
		booking.setStartTime(dto.getStartTime());
		booking.setEndTime(dto.getEndTime());
		booking.setStatus(BookingStatus.RESERVED);
		booking.setQuotedPrice(quotedPrice);
		booking.setPenaltyAmount(BigDecimal.ZERO);
		booking.setPaymentStatus(PaymentStatus.PENDING);

		Booking savedBooking = bookingRepository.save(booking);

		// Save event log
		saveEvent(savedBooking, slot, EventType.BOOKING_CREATED, "Booking created successfully");

		return smartParkMapper.toBookingResponse(savedBooking);
	}

	// Get All Bookings
	@Override
	@Transactional(readOnly = true)
	public List<BookingResponseDto> getAllBookings() {

		return bookingRepository.findAll().stream().map(smartParkMapper::toBookingResponse).toList();
	}

	// Get Booking By ID
	@Override
	@Transactional(readOnly = true)
	public BookingResponseDto getBookingById(Long id) {

		Booking booking = getBooking(id);

		return smartParkMapper.toBookingResponse(booking);
	}

	// Cancel Booking
	@Override
	public BookingResponseDto cancelBooking(Long id) {

		Booking booking = getBooking(id);

		if (booking.getStatus() != BookingStatus.RESERVED) {
			throw new BadRequestException("Only reserved bookings can be cancelled");
		}

		booking.setStatus(BookingStatus.CANCELLED);

		Booking updatedBooking = bookingRepository.save(booking);

		saveEvent(updatedBooking, updatedBooking.getParkingSlot(), EventType.BOOKING_CANCELLED, "Booking cancelled");

		return smartParkMapper.toBookingResponse(updatedBooking);
	}

	// Check In
	@Override
	public BookingResponseDto checkIn(Long id) {

		Booking booking = getBooking(id);

		if (booking.getStatus() != BookingStatus.RESERVED) {
			throw new BadRequestException("Only reserved bookings can be checked in");
		}

		booking.setStatus(BookingStatus.ACTIVE);
		booking.setCheckedInAt(Instant.now());

		Booking updatedBooking = bookingRepository.save(booking);

		saveEvent(updatedBooking, updatedBooking.getParkingSlot(), EventType.CHECK_IN, "Vehicle checked in");

		return smartParkMapper.toBookingResponse(updatedBooking);
	}

	@Override
	public BookingResponseDto checkOut(Long id) {

		Booking booking = getBooking(id);

		if (booking.getStatus() != BookingStatus.ACTIVE && booking.getStatus() != BookingStatus.OVERSTAY) {
			throw new BadRequestException("Only active or overstay bookings can be checked out");
		}

		Instant checkoutTime = Instant.now();

		booking.setCheckedOutAt(checkoutTime);
		booking.setStatus(BookingStatus.COMPLETED);

		// Provisional final amount.
		// Dynamic overstay penalty calculation will be added
		// through the pricing calculation service.
		booking.setFinalAmount(booking.getQuotedPrice());

		if (booking.getPenaltyAmount() == null) {
			booking.setPenaltyAmount(BigDecimal.ZERO);
		}

		Booking updatedBooking = bookingRepository.save(booking);

		saveEvent(updatedBooking, updatedBooking.getParkingSlot(), EventType.CHECK_OUT, "Vehicle checked out");

		return smartParkMapper.toBookingResponse(updatedBooking);
	}

	private Booking getBooking(Long id) {

		return bookingRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + id));
	}

	// Provisional base price calculation
	private BigDecimal calculateBasePrice(Double baseRatePerHour, Instant startTime, Instant endTime) {

		if (baseRatePerHour == null || baseRatePerHour <= 0) {
			throw new BadRequestException("Parking slot base rate must be greater than zero");
		}

		long minutes = Duration.between(startTime, endTime).toMinutes();

		BigDecimal hours = BigDecimal.valueOf(minutes).divide(BigDecimal.valueOf(60), 2, RoundingMode.HALF_UP);

		return BigDecimal.valueOf(baseRatePerHour).multiply(hours).setScale(2, RoundingMode.HALF_UP);
	}

	// Save Event Log
	private void saveEvent(Booking booking, ParkingSlot slot, EventType eventType, String details) {

		EventLog eventLog = new EventLog();

		eventLog.setBooking(booking);
		eventLog.setParkingSlot(slot);
		eventLog.setEvent(eventType);
		eventLog.setDetails(details);

		eventLogRepository.save(eventLog);
	}

	@Override
	@Transactional
	public BookingResponseDto updateBookingFields(Long bookingId, Map<String, Object> updates) {

		Booking booking = bookingRepository.findById(bookingId)
				.orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

		if (updates == null || updates.isEmpty()) {
			throw new BadRequestException("Update data cannot be empty");
		}

		if (!updates.containsKey("endTime") || updates.size() != 1) {
			throw new BadRequestException("Only endTime can be updated");
		}

		if (booking.getStatus() != BookingStatus.RESERVED && booking.getStatus() != BookingStatus.ACTIVE) {

			throw new BadRequestException("Booking cannot be extended in current status");
		}

		Instant oldEndTime = booking.getEndTime();
		Instant newEndTime;

		try {
			newEndTime = Instant.parse(updates.get("endTime").toString());
		} catch (Exception e) {
			throw new BadRequestException("Invalid endTime format. Use ISO-8601 format");
		}

		if (!newEndTime.isAfter(oldEndTime)) {
			throw new BadRequestException("New end time must be greater than current end time");
		}

		BigDecimal extraPrice = calculateBasePrice(booking.getParkingSlot().getBaseRatePerHour(), oldEndTime,
				newEndTime);

		BigDecimal oldPrice = booking.getQuotedPrice() != null ? booking.getQuotedPrice() : BigDecimal.ZERO;

		BigDecimal updatedPrice = oldPrice.add(extraPrice);

		booking.setEndTime(newEndTime);
		booking.setQuotedPrice(updatedPrice);

		Booking updatedBooking = bookingRepository.save(booking);

		return smartParkMapper.toBookingResponse(updatedBooking);
	}
}
