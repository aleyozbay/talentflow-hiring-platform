package com.smartict.hr.app.security.repository;

import com.smartict.hr.app.security.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;


public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);


}

