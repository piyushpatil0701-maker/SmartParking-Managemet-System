package com.example.demo.entity;

import java.util.ArrayList;
import java.util.List;

import com.example.demo.enums.SlotStatus;
import com.example.demo.enums.SlotType;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.RequiredArgsConstructor;


@Data
@Entity
@AllArgsConstructor
@RequiredArgsConstructor
@Table(name = "parking_slots")
public class ParkingSlot {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
	
	@Column(unique = true,nullable = false)
	private String code;
	
	private Integer level;
	
	private String zone;
	
	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private SlotType slotType;
	
	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private SlotStatus slotStatus = SlotStatus.AVAILABLE;
	
	@Column(nullable = false)
	private Double baseRatePerHour;
	
	@OneToMany(mappedBy = "parkingSlot")
    private List<Booking> bookings = new ArrayList<>();
	
}
