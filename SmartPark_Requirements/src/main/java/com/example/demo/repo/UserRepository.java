package com.example.demo.repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.entity.Users;
import com.example.demo.enums.UserType;

public interface UserRepository extends JpaRepository<Users, Long> {

	Optional<Users> findByEmail(String email);
	
	boolean existsByEmailAndIdNot(String email, Long id);

    
    boolean existsByEmail(String email);

    
    List<Users> findByUserType(UserType userType);
}
