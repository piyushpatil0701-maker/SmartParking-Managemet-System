
package com.example.demo.serviceimpl;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.dto.Mapper;
import com.example.demo.dto.ParkingSlotRequestDto;
import com.example.demo.dto.ParkingSlotResponseDto;
import com.example.demo.entity.ParkingSlot;
import com.example.demo.enums.SlotStatus;
import com.example.demo.exceptions.ResourceAlreadyExistsException;
import com.example.demo.exceptions.ResourceNotFoundException;
import com.example.demo.repo.ParkingSlotRepository;
import com.example.demo.service.ParkingSlotService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class ParkingSlotServiceImpl implements ParkingSlotService {

	private final ParkingSlotRepository parkingSlotRepository;

	private final Mapper smartParkMapper;

	@Override
	public ParkingSlotResponseDto createParkingSlot(ParkingSlotRequestDto dto) {

		if (parkingSlotRepository.existsByCode(dto.getCode())) {
			throw new ResourceAlreadyExistsException("Parking slot already exists with code: " + dto.getCode());
		}

		ParkingSlot parkingSlot = smartParkMapper.toParkingSlotEntity(dto);

		// DTO status maps to entity slotStatus
		if (dto.getStatus() != null) {
			parkingSlot.setSlotStatus(dto.getStatus());
		} else {
			parkingSlot.setSlotStatus(SlotStatus.AVAILABLE);
		}

		ParkingSlot savedSlot = parkingSlotRepository.save(parkingSlot);

		return toResponse(savedSlot);
	}

	@Override
	@Transactional(readOnly = true)
	public List<ParkingSlotResponseDto> getAllParkingSlots() {

		return parkingSlotRepository.findAll().stream().map(this::toResponse).toList();
	}

	@Override
	@Transactional(readOnly = true)
	public ParkingSlotResponseDto getParkingSlotById(Long id) {

		ParkingSlot parkingSlot = parkingSlotRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Parking slot not found with id: " + id));

		return toResponse(parkingSlot);
	}

	@Override
	public ParkingSlotResponseDto updateParkingSlot(Long id, ParkingSlotRequestDto dto) {

		ParkingSlot existingSlot = parkingSlotRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Parking slot not found with id: " + id));

		// Check duplicate slot code
		parkingSlotRepository.findByCode(dto.getCode()).ifPresent(slot -> {
			if (!slot.getId().equals(id)) {
				throw new ResourceAlreadyExistsException("Parking slot already exists with code: " + dto.getCode());
			}
		});

		// Update fields
		existingSlot.setCode(dto.getCode());
		existingSlot.setLevel(dto.getLevel());
		existingSlot.setZone(dto.getZone());
		existingSlot.setSlotType(dto.getSlotType());
		existingSlot.setBaseRatePerHour(dto.getBaseRatePerHour());

		if (dto.getStatus() != null) {
			existingSlot.setSlotStatus(dto.getStatus());
		}

		ParkingSlot updatedSlot = parkingSlotRepository.save(existingSlot);

		return toResponse(updatedSlot);
	}

	@Override
	public void deleteParkingSlot(Long id) {

		ParkingSlot parkingSlot = parkingSlotRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Parking slot not found with id: " + id));

		parkingSlotRepository.delete(parkingSlot);
	}

	private ParkingSlotResponseDto toResponse(ParkingSlot parkingSlot) {

		ParkingSlotResponseDto response = smartParkMapper.toParkingSlotResponse(parkingSlot);

		// Entity property is slotStatus, DTO property is status
		response.setStatus(parkingSlot.getSlotStatus());

		return response;
	}
}
