package com.loopline.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("users")
public record User(@Id String handle, String name, String bio, String avatarUrl, String passwordHash) {}
