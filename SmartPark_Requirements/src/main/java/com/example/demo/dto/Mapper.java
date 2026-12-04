package com.example.demo.dto;

import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.example.demo.entity.Booking;
import com.example.demo.entity.EventLog;
import com.example.demo.entity.ParkingSlot;
import com.example.demo.entity.PricingRule;
import com.example.demo.entity.Users;
import com.example.demo.entity.Vehicles;

@org.mapstruct.Mapper(componentModel = "spring")
public interface Mapper {
	
	@Mapping(source = "status", target = "slotStatus")
	ParkingSlot toParkingSlotEntity(ParkingSlotRequestDto dto);

	@Mapping(source = "slotStatus", target = "status")
	ParkingSlotResponseDto toParkingSlotResponse(ParkingSlot parkingSlot);

	UserResponseDto toUserResponse(Users entity);

	Users toUserEntity(UserRequestDto dto);

	@Mapping(source = "owner.id", target = "ownerId")
	VehicleResponseDto toVehicleResponse(Vehicles vehicle);

	@Mapping(target = "id", ignore = true)
	@Mapping(target = "createdAt", ignore = true)
	void updateUserFromDto(UserRequestDto dto, @MappingTarget Users user);

	@Mapping(target = "id", ignore = true)
	@Mapping(target = "owner", ignore = true)
	@Mapping(target = "bookings", ignore = true)
	Vehicles toVehicleEntity(VehicleRequestDto dto);

	@Mapping(target = "id", ignore = true)
	@Mapping(target = "owner", ignore = true)
	@Mapping(target = "bookings", ignore = true)
	void updateVehicleFromDto(VehicleRequestDto dto, @MappingTarget Vehicles vehicle);


	
	PricingRuleResponseDto toPricingRuleResponse(PricingRule pricingRule);

	PricingRule toPricingRuleEntity(PricingRuleRequestDto dto);

	// Booking Entity to BookingResponseDto
	@Mapping(source = "parkingSlot.id", target = "slotId")
	@Mapping(source = "parkingSlot.code", target = "slotCode")
	@Mapping(source = "vehicle.id", target = "vehicleId")
	@Mapping(source = "vehicle.plateNumber", target = "plateNumber")
	@Mapping(source = "user.id", target = "userId")
	@Mapping(source = "user.fullName", target = "userName")
	BookingResponseDto toBookingResponse(Booking booking);

	// EventLog Entity to EventLogResponseDto

	@Mapping(source = "booking.id", target = "bookingId")
	@Mapping(source = "parkingSlot.id", target = "slotId")
	@Mapping(source = "parkingSlot.code", target = "slotCode")
	@Mapping(source = "actor.id", target = "actorId")
	@Mapping(source = "actor.fullName", target = "actorName")
	EventLogResponseDto toEventLogResponse(EventLog eventLog);
}
