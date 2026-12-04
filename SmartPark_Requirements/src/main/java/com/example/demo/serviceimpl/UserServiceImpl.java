package com.example.demo.serviceimpl;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.dto.Mapper;
import com.example.demo.dto.UserRequestDto;
import com.example.demo.dto.UserResponseDto;
import com.example.demo.entity.Users;
import com.example.demo.exceptions.ResourceAlreadyExistsException;
import com.example.demo.exceptions.ResourceNotFoundException;
import com.example.demo.repo.UserRepository;
import com.example.demo.service.UserService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class UserServiceImpl implements UserService {

	private final UserRepository userRepository;
	private final Mapper smartParkMapper;


	@Override
	public UserResponseDto createUser(UserRequestDto dto) {

		if (userRepository.existsByEmail(dto.getEmail())) {
			throw new ResourceAlreadyExistsException("User already exists with email: " + dto.getEmail());
		}

		Users user = smartParkMapper.toUserEntity(dto);

		Users savedUser = userRepository.save(user);

		return smartParkMapper.toUserResponse(savedUser);
	}

	@Override
	@Transactional(readOnly = true)
	public List<UserResponseDto> getAllUsers() {

		List<Users> users = userRepository.findAll();

		return users.stream().map(smartParkMapper::toUserResponse).toList();
	}

	@Override
	@Transactional(readOnly = true)
	public UserResponseDto getUserById(Long id) {

		Users user = userRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

		return smartParkMapper.toUserResponse(user);
	}

	@Override
	public UserResponseDto updateUser(Long id, UserRequestDto dto) {

		Users existingUser = userRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

		if (userRepository.existsByEmailAndIdNot(dto.getEmail(), id)) {
			throw new ResourceAlreadyExistsException("Email already exists: " + dto.getEmail());
		}

		smartParkMapper.updateUserFromDto(dto, existingUser);

		Users updatedUser = userRepository.save(existingUser);

		return smartParkMapper.toUserResponse(updatedUser);
	}

	@Override
	public void deleteUser(Long id) {

		Users user = userRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

		userRepository.delete(user);
	}

}
