package com.loopline.model;

import java.time.Instant;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("comments")
@CompoundIndex(def = "{'postId': 1, 'createdAt': 1}")
public record Comment(@Id String id, String postId, String author, String text, Instant createdAt) {}
