package com.example.demo.service;

import java.util.List;

import com.example.demo.dto.UserRequestDto;
import com.example.demo.dto.UserResponseDto;

public interface UserService {

	UserResponseDto createUser(UserRequestDto user);
	List<UserResponseDto> getAllUsers();
	UserResponseDto getUserById(Long id);
	UserResponseDto updateUser(Long id,UserRequestDto user);
	void deleteUser(Long id);
}
