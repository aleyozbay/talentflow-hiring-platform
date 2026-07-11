package com.smartict.hr.base.util;

import com.querydsl.core.types.dsl.*;
import com.querydsl.core.types.Predicate;
import com.querydsl.core.BooleanBuilder;
import com.smartict.hr.base.dto.FilterCriteria;
import com.smartict.hr.base.enums.FilterOperation;
import lombok.extern.slf4j.Slf4j;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * QueryDSL Predicate Builder - Dinamik filtreleme için yardımcı sınıf
 * Kullanım:
 * <pre>
 * PredicateBuilder builder = new PredicateBuilder();
 * builder.add(new FilterCriteria("name", FilterOperation.CONTAINS, "John"));
 * builder.add(new FilterCriteria("age", FilterOperation.GREATER_THAN, 25));
 * Predicate predicate = builder.build();
 * </pre>
 */
@Slf4j
public class PredicateBuilder {
    
    private final BooleanBuilder booleanBuilder;
    private final List<FilterCriteria<?>> criteria;
    
    public PredicateBuilder() {
        this.booleanBuilder = new BooleanBuilder();
        this.criteria = new ArrayList<>();
    }
    
    /**
     * Filtreleme kriteri ekle
     */
    public <T> PredicateBuilder add(FilterCriteria<T> criterion) {
        if (criterion != null && criterion.getField() != null && criterion.getOperation() != null) {
            criteria.add(criterion);
        }
        return this;
    }
    
    /**
     * Basit eşitlik filtresi ekle
     */
    public <T> PredicateBuilder addEquals(String field, T value) {
        if (value != null) {
            add(new FilterCriteria<>(field, FilterOperation.EQUALS, value));
        }
        return this;
    }
    
    /**
     * Contains filtresi ekle (String için)
     */
    public PredicateBuilder addContains(String field, String value) {
        if (value != null && !value.trim().isEmpty()) {
            add(new FilterCriteria<>(field, FilterOperation.CONTAINS, value));
        }
        return this;
    }
    
    /**
     * IN filtresi ekle
     */
    public <T> PredicateBuilder addIn(String field, List<T> values) {
        if (values != null && !values.isEmpty()) {
            add(new FilterCriteria<>(field, FilterOperation.IN, values));
        }
        return this;
    }
    
    /**
     * Tarih aralığı filtresi ekle
     */
    public PredicateBuilder addDateRange(String field, LocalDateTime from, LocalDateTime to) {
        if (from != null && to != null) {
            FilterCriteria<LocalDateTime> criterion = new FilterCriteria<>(field, FilterOperation.BETWEEN, from);
            criterion.setValueTo(to);
            add(criterion);
        } else if (from != null) {
            add(new FilterCriteria<>(field, FilterOperation.GREATER_THAN_OR_EQUAL, from));
        } else if (to != null) {
            add(new FilterCriteria<>(field, FilterOperation.LESS_THAN_OR_EQUAL, to));
        }
        return this;
    }
    
    /**
     * Predicate oluştur
     */
    public Predicate build() {
        return booleanBuilder.getValue();
    }
    
    /**
     * QueryDSL path ile predicate oluştur
     */
    public <T> Predicate buildWith(PathBuilder<T> entityPath) {
        for (FilterCriteria<?> criterion : criteria) {
            try {
                Predicate predicate = createPredicate(entityPath, criterion);
                if (predicate != null) {
                    booleanBuilder.and(predicate);
                }
            } catch (Exception e) {
                log.warn("Failed to create predicate for field: {} with operation: {}", 
                        criterion.getField(), criterion.getOperation(), e);
            }
        }
        return booleanBuilder.getValue();
    }
    
    /**
     * PathBuilder olmadan, field adlarıyla direkt predicate oluştur
     */
    @SuppressWarnings("unchecked")
    private <T> Predicate createPredicate(PathBuilder<T> entityPath, FilterCriteria<?> criterion) {
        String field = criterion.getField();
        FilterOperation operation = criterion.getOperation();
        Object value = criterion.getValue();
        
        if (value == null && operation != FilterOperation.IS_NULL && operation != FilterOperation.IS_NOT_NULL) {
            return null;
        }
        
        // Field type'ı belirle ve uygun path'i al
        return createTypedPredicate(entityPath, field, operation, value, criterion.getValueTo());
    }
    
    @SuppressWarnings("unchecked")
    private <T> Predicate createTypedPredicate(PathBuilder<T> entityPath, String field, 
                                                FilterOperation operation, Object value, Object valueTo) {
        
        // String işlemleri
        if (value instanceof String || operation == FilterOperation.CONTAINS || 
            operation == FilterOperation.STARTS_WITH || operation == FilterOperation.ENDS_WITH) {
            return createStringPredicate(entityPath.getString(field), operation, (String) value);
        }
        
        // Number işlemleri
        if (value instanceof Number) {
            if (value instanceof Integer) {
                return createNumberPredicate(entityPath.getNumber(field, Integer.class), operation, 
                        (Integer) value, (Integer) valueTo);
            } else if (value instanceof Long) {
                return createNumberPredicate(entityPath.getNumber(field, Long.class), operation, 
                        (Long) value, (Long) valueTo);
            } else if (value instanceof Double) {
                return createNumberPredicate(entityPath.getNumber(field, Double.class), operation, 
                        (Double) value, (Double) valueTo);
            }
        }
        
        // LocalDateTime işlemleri
        if (value instanceof LocalDateTime) {
            return createDateTimePredicate(entityPath.getDateTime(field, LocalDateTime.class), operation, 
                    (LocalDateTime) value, (LocalDateTime) valueTo);
        }
        
        // LocalDate işlemleri
        if (value instanceof LocalDate) {
            return createDatePredicate(entityPath.getDate(field, LocalDate.class), operation, 
                    (LocalDate) value, (LocalDate) valueTo);
        }
        
        // Boolean işlemleri
        if (value instanceof Boolean) {
            return createBooleanPredicate(entityPath.getBoolean(field), operation, (Boolean) value);
        }
        
        // Enum işlemleri
        if (value instanceof Enum) {
            return createEnumPredicate(entityPath, field, operation, (Enum<?>) value);
        }
        
        // List işlemleri (IN, NOT_IN)
        if (value instanceof List) {
            return createListPredicate(entityPath, field, operation, (List<?>) value);
        }
        
        // Null kontrolü
        if (operation == FilterOperation.IS_NULL) {
            return entityPath.get(field).isNull();
        }
        if (operation == FilterOperation.IS_NOT_NULL) {
            return entityPath.get(field).isNotNull();
        }
        
        return null;
    }
    
    // String predicate'leri
    private Predicate createStringPredicate(StringPath path, FilterOperation operation, String value) {
        if (path == null || value == null) return null;
        
        return switch (operation) {
            case EQUALS -> path.equalsIgnoreCase(value);
            case NOT_EQUALS -> path.notEqualsIgnoreCase(value);
            case CONTAINS -> path.containsIgnoreCase(value);
            case STARTS_WITH -> path.startsWithIgnoreCase(value);
            case ENDS_WITH -> path.endsWithIgnoreCase(value);
            case IS_NULL -> path.isNull();
            case IS_NOT_NULL -> path.isNotNull();
            default -> null;
        };
    }
    
    // Number predicate'leri
    private <N extends Number & Comparable<?>> Predicate createNumberPredicate(
            NumberPath<N> path, FilterOperation operation, N value, N valueTo) {
        if (path == null || value == null) return null;
        
        return switch (operation) {
            case EQUALS -> path.eq(value);
            case NOT_EQUALS -> path.ne(value);
            case GREATER_THAN -> path.gt(value);
            case GREATER_THAN_OR_EQUAL -> path.goe(value);
            case LESS_THAN -> path.lt(value);
            case LESS_THAN_OR_EQUAL -> path.loe(value);
            case BETWEEN -> valueTo != null ? path.between(value, valueTo) : null;
            case IS_NULL -> path.isNull();
            case IS_NOT_NULL -> path.isNotNull();
            default -> null;
        };
    }
    
    // DateTime predicate'leri
    private Predicate createDateTimePredicate(DateTimePath<LocalDateTime> path, FilterOperation operation, 
                                               LocalDateTime value, LocalDateTime valueTo) {
        if (path == null || value == null) return null;
        
        return switch (operation) {
            case EQUALS -> path.eq(value);
            case NOT_EQUALS -> path.ne(value);
            case GREATER_THAN -> path.gt(value);
            case GREATER_THAN_OR_EQUAL -> path.goe(value);
            case LESS_THAN -> path.lt(value);
            case LESS_THAN_OR_EQUAL -> path.loe(value);
            case BETWEEN -> valueTo != null ? path.between(value, valueTo) : null;
            case IS_NULL -> path.isNull();
            case IS_NOT_NULL -> path.isNotNull();
            default -> null;
        };
    }
    
    // Date predicate'leri
    private Predicate createDatePredicate(DatePath<LocalDate> path, FilterOperation operation, 
                                           LocalDate value, LocalDate valueTo) {
        if (path == null || value == null) return null;
        
        return switch (operation) {
            case EQUALS -> path.eq(value);
            case NOT_EQUALS -> path.ne(value);
            case GREATER_THAN -> path.gt(value);
            case GREATER_THAN_OR_EQUAL -> path.goe(value);
            case LESS_THAN -> path.lt(value);
            case LESS_THAN_OR_EQUAL -> path.loe(value);
            case BETWEEN -> valueTo != null ? path.between(value, valueTo) : null;
            case IS_NULL -> path.isNull();
            case IS_NOT_NULL -> path.isNotNull();
            default -> null;
        };
    }
    
    // Boolean predicate'leri
    private Predicate createBooleanPredicate(BooleanPath path, FilterOperation operation, Boolean value) {
        if (path == null || value == null) return null;
        
        return switch (operation) {
            case EQUALS -> path.eq(value);
            case NOT_EQUALS -> path.ne(value);
            case IS_NULL -> path.isNull();
            case IS_NOT_NULL -> path.isNotNull();
            default -> null;
        };
    }
    
    // Enum predicate'leri
    @SuppressWarnings({"unchecked", "rawtypes"})
    private <T> Predicate createEnumPredicate(PathBuilder<T> entityPath, String field, 
                                               FilterOperation operation, Enum<?> value) {
        if (value == null) return null;
        
        EnumPath enumPath = entityPath.getEnum(field, (Class) value.getClass());
        
        return switch (operation) {
            case EQUALS -> enumPath.eq(value);
            case NOT_EQUALS -> enumPath.ne(value);
            case IS_NULL -> enumPath.isNull();
            case IS_NOT_NULL -> enumPath.isNotNull();
            default -> null;
        };
    }
    
    // List predicate'leri (IN, NOT_IN)
    @SuppressWarnings({"unchecked", "rawtypes"})
    private <T> Predicate createListPredicate(PathBuilder<T> entityPath, String field, 
                                               FilterOperation operation, List<?> values) {
        if (values == null || values.isEmpty()) return null;
        
        Object firstValue = values.get(0);
        
        if (firstValue instanceof String) {
            StringPath path = entityPath.getString(field);
            return operation == FilterOperation.IN ? path.in((List<String>) values) : path.notIn((List<String>) values);
        } else if (firstValue instanceof Number) {
            // Generic number path
            return operation == FilterOperation.IN ? 
                    entityPath.get(field).in(values) : entityPath.get(field).notIn(values);
        } else if (firstValue instanceof Enum) {
            EnumPath enumPath = entityPath.getEnum(field, (Class) firstValue.getClass());
            return operation == FilterOperation.IN ? enumPath.in(values) : enumPath.notIn(values);
        }
        
        return null;
    }
    
    /**
     * Tüm kriterleri temizle
     */
    public void clear() {
        criteria.clear();
    }
    
    /**
     * Toplam kriter sayısı
     */
    public int size() {
        return criteria.size();
    }
}
