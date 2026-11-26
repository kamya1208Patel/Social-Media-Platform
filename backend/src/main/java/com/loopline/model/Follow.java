package com.loopline.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("followers")
public record Follow(@Id String id, @Indexed String follower, @Indexed String followed) {}
