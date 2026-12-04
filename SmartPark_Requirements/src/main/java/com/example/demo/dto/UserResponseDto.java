package com.example.demo.dto;

import java.time.Instant;

import com.example.demo.enums.UserType;

import lombok.Data;

@Data
public class UserResponseDto {

    private Long id;

    private String fullName;

    private String email;
 
    private UserType userType;

    private String phone;

    private Instant createdAt;	
}
