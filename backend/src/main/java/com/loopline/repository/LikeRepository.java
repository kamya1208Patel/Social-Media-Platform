package com.loopline.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import com.loopline.model.Like;

public interface LikeRepository extends MongoRepository<Like, String> {
    long countByPostId(String postId);
}
