package com.smartict.hr.app.question.entity;

import com.smartict.hr.base.entity.BaseEntity;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "labels")
@Getter
@Setter
public class Label extends BaseEntity {
    private String name;
}