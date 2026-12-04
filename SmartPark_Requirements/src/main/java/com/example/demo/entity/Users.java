package com.example.demo.entity;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import com.example.demo.enums.UserType;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.RequiredArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@RequiredArgsConstructor
@Table(name = "users")
public class Users {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
	
	@Column(nullable = false)
	private String fullName;
	
	@Column(unique = true, nullable = false)
	private 	String email;
	
	@Enumerated(EnumType.STRING)
	@Column(name = "user_Type", nullable = false)
	private UserType userType;
	
	private String mobile;
	
	@Column(updatable = false)
	private Instant createdAt;
	


    @OneToMany(mappedBy = "owner")
    private List<Vehicles> vehicles = new ArrayList<>();

  
    @OneToMany(mappedBy = "user")
    private List<Booking> bookings = new ArrayList<>();

	
	@PrePersist
	public void onCreate() {
		createdAt = Instant.now();
	}
}


