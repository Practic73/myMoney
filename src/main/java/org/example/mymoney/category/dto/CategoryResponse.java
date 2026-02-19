package org.example.mymoney.category.dto;

import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class CategoryResponse {
    Long id;
    String name;
    boolean favorite;
}

