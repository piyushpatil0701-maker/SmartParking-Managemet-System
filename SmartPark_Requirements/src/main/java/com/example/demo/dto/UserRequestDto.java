package com.example.demo.dto;

import com.example.demo.enums.UserType;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UserRequestDto {

	 @NotBlank(message = "Full name is required")
	    private String fullName;

	    @NotBlank(message = "Email is required")
	    @Email(message = "Please enter a valid email")
	    private String email;

	    @NotNull(message = "User type is required")
	    private UserType userType;

	    private String mobile;
}
