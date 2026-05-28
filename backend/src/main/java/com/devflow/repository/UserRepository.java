package com.devflow.repository;

import com.devflow.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Data access layer for User entity.
 * Spring Data JPA generates SQL queries automatically from method names.
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    /** Used during login to look up user by username */
    Optional<User> findByUsername(String username);

    /** Used during registration to check for duplicate email */
    Optional<User> findByEmail(String email);

    /** Registration check: ensure username is not already taken */
    boolean existsByUsername(String username);

    /** Registration check: ensure email is not already registered */
    boolean existsByEmail(String email);
}
