package org.example.mymoney.category;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    List<Category> findAllByUserIdOrderByFavoriteDescNameAsc(Long userId);

    List<Category> findAllByUserIdAndFavoriteOrderByNameAsc(Long userId, boolean favorite);

    Optional<Category> findByIdAndUserId(Long categoryId, Long userId);
}

