package com.loopline.model;

import java.time.Instant;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("posts")
@CompoundIndex(def = "{'author': 1, 'createdAt': -1}")
public record Post(@Id String id, String author, String text, String imageUrl, Instant createdAt) {}
