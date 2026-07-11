package com.smartict.hr.base.dto;

import lombok.Data;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

@Data
public class PaginationRequestDTO {
    private int page = 0;
    private int size = 10;
    private String sortBy = "id";
    private String sortDirection = "asc";

    public Pageable toPageable() {
        // sortBy ve sortDirection null veya boş ise default değerleri kullan
        String sortField = (sortBy == null || sortBy.trim().isEmpty()) ? "id" : sortBy;
        String direction = (sortDirection == null || sortDirection.trim().isEmpty()) ? "asc" : sortDirection;
        

        // Bazı durumlarda camelCase beklenebilir, bu yüzden mapping yapıyoruz
        if (sortField != null) {
            // Yaygın field mapping'leri
            switch (sortField) {
                case "created_at":
                    sortField = "created_at"; // BaseEntity'de created_at var
                    break;
                case "updated_at":
                    sortField = "updated_at"; // BaseEntity'de updated_at var
                    break;
                case "createdAt":
                    sortField = "created_at"; // camelCase'den snake_case'e
                    break;
                case "updatedAt":
                    sortField = "updated_at"; // camelCase'den snake_case'e
                    break;
                default:
                    // Diğer field'lar olduğu gibi kalır
                    break;
            }
        }
        
        Sort.Direction sortDir = direction.equalsIgnoreCase("asc") ? Sort.Direction.ASC : Sort.Direction.DESC;
        
        // Sort field'ı oluştur - Spring Data JPA property path kullanır
        Sort sort = Sort.by(sortDir, sortField);
        
        return PageRequest.of(page, size, sort);
    }

}

