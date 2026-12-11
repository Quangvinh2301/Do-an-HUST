package com.hust.ielts.repository;

import com.hust.ielts.entity.User;
import com.hust.ielts.enums.Role;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, UUID> {
    Optional<User> findByEmailAndActiveTrue(String email);

    boolean existsByEmail(String email);

    List<User> findByRoleAndActiveTrueOrderByFullNameAsc(Role role);
}
