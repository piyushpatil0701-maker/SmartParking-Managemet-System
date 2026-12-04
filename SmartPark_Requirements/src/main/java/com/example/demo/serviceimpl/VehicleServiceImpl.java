package com.example.demo.serviceimpl;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.dto.Mapper;
import com.example.demo.dto.VehicleRequestDto;
import com.example.demo.dto.VehicleResponseDto;
import com.example.demo.entity.Users;
import com.example.demo.entity.Vehicles;
import com.example.demo.exceptions.BadRequestException;
import com.example.demo.exceptions.ResourceAlreadyExistsException;
import com.example.demo.exceptions.ResourceNotFoundException;
import com.example.demo.repo.BookingRepository;
import com.example.demo.repo.UserRepository;
import com.example.demo.repo.VehicleRepository;
import com.example.demo.service.VehicleService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class VehicleServiceImpl implements VehicleService {

	private final VehicleRepository vehicleRepository;
	private final UserRepository userRepository;
	private final Mapper smartParkMapper;
	private final BookingRepository bookingRepository;

	@Override
	public VehicleResponseDto createVehicle(VehicleRequestDto dto) {

		if (vehicleRepository.existsByPlateNumber(dto.getPlateNumber())) {
			throw new ResourceAlreadyExistsException(
					"Vehicle already exists with plate number: " + dto.getPlateNumber());
		}

		Users owner = userRepository.findById(dto.getOwnerId())
				.orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + dto.getOwnerId()));

		Vehicles vehicle = smartParkMapper.toVehicleEntity(dto);

		vehicle.setOwner(owner);

		Vehicles savedVehicle = vehicleRepository.save(vehicle);

		return smartParkMapper.toVehicleResponse(savedVehicle);
	}

	@Override
	@Transactional(readOnly = true)
	public List<VehicleResponseDto> getAllVehicles() {

		return vehicleRepository.findAll().stream().map(smartParkMapper::toVehicleResponse).toList();
	}

	@Override
	@Transactional(readOnly = true)
	public VehicleResponseDto getVehicleById(Long id) {

		Vehicles vehicle = vehicleRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Vehicle not found with id: " + id));

		return smartParkMapper.toVehicleResponse(vehicle);
	}

	public VehicleResponseDto updateVehicle(Long id, VehicleRequestDto dto) {

		Vehicles existingVehicle = vehicleRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Vehicle not found with id: " + id));

		if (vehicleRepository.existsByPlateNumberAndIdNot(dto.getPlateNumber(), id)) {

			throw new ResourceAlreadyExistsException("Plate number already exists: " + dto.getPlateNumber());
		}

		Users owner = userRepository.findById(dto.getOwnerId())
				.orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + dto.getOwnerId()));

		smartParkMapper.updateVehicleFromDto(dto, existingVehicle);

		existingVehicle.setOwner(owner);

		Vehicles updatedVehicle = vehicleRepository.save(existingVehicle);

		return smartParkMapper.toVehicleResponse(updatedVehicle);
	}

	@Override
	public void deleteVehicle(Long id) {

		Vehicles vehicle = vehicleRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Vehicle not found with id: " + id));

		if (bookingRepository.existsByVehicle_Id(id)) {
			throw new BadRequestException("Vehicle cannot be deleted because bookings exist for it");
		}

		vehicleRepository.delete(vehicle);
	}
}
