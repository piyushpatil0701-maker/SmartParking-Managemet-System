package com.example.demo.repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.entity.Vehicles;
import com.example.demo.enums.VehicleType;

public interface VehicleRepository extends JpaRepository<Vehicles, Long> {

	
    Optional<Vehicles> findByPlateNumber(String plateNumber);

    boolean existsByPlateNumber(String plateNumber);

    boolean existsByPlateNumberAndIdNot(String plateNumber, Long id);

    boolean existsByOwner_Id(Long ownerId);
    
    
    List<Vehicles> findByOwner_Id(Long ownerId);

    List<Vehicles> findByVehicleType(VehicleType vehicleType);

    List<Vehicles> findByOwner_IdAndVehicleType(
            Long ownerId, VehicleType vehicleType);
}
