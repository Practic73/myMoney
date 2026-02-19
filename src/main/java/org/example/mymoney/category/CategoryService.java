package org.example.mymoney.category;

import lombok.RequiredArgsConstructor;
import org.example.mymoney.category.dto.CategoryRequest;
import org.example.mymoney.category.dto.CategoryResponse;
import org.example.mymoney.user.CurrentUserService;
import org.example.mymoney.user.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final CurrentUserService currentUserService;

    @Transactional
    public CategoryResponse create(CategoryRequest request) {
        User user = currentUserService.getCurrentUser();
        Category category = Category.builder()
                .name(request.getName())
                .favorite(request.isFavorite())
                .user(user)
                .build();
        return toResponse(categoryRepository.save(category));
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> findCategories(Boolean favorite) {
        User user = currentUserService.getCurrentUser();
        List<Category> categories;
        if (favorite != null) {
            categories = categoryRepository.findAllByUserIdAndFavoriteOrderByNameAsc(user.getId(), favorite);
        } else {
            categories = categoryRepository.findAllByUserIdOrderByFavoriteDescNameAsc(user.getId());
        }
        return categories.stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public CategoryResponse toggleFavorite(Long categoryId) {
        User user = currentUserService.getCurrentUser();
        Category category = categoryRepository.findByIdAndUserId(categoryId, user.getId())
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Категория не найдена"));
        category.setFavorite(!category.isFavorite());
        return toResponse(categoryRepository.save(category));
    }

    @Transactional
    public void delete(Long categoryId) {
        User user = currentUserService.getCurrentUser();
        Category category = categoryRepository.findByIdAndUserId(categoryId, user.getId())
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Категория не найдена"));
        categoryRepository.delete(category);
    }

    private CategoryResponse toResponse(Category category) {
        return CategoryResponse.builder()
                .id(category.getId())
                .name(category.getName())
                .favorite(category.isFavorite())
                .build();
    }
}

