package com.smartict.hr.app.application.entity;

import com.smartict.hr.base.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationType extends BaseEntity {
    @Column(name = "type_name", nullable = false)
    private String typeName;
}
