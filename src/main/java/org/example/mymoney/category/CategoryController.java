package org.example.mymoney.category;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.mymoney.category.dto.CategoryRequest;
import org.example.mymoney.category.dto.CategoryResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @PostMapping
    public ResponseEntity<CategoryResponse> createCategory(@Valid @RequestBody CategoryRequest request) {
        return ResponseEntity.ok(categoryService.create(request));
    }

    @GetMapping
    public ResponseEntity<List<CategoryResponse>> listCategories(@RequestParam(value = "favorite", required = false) Boolean favorite) {
        return ResponseEntity.ok(categoryService.findCategories(favorite));
    }

    @PatchMapping("/{id}/favorite")
    public ResponseEntity<CategoryResponse> toggleFavorite(@PathVariable Long id) {
        return ResponseEntity.ok(categoryService.toggleFavorite(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        categoryService.delete(id);
        return ResponseEntity.noContent().build();
    }
}

