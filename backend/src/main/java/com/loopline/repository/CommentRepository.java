package com.loopline.repository;

import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;
import com.loopline.model.Comment;

public interface CommentRepository extends MongoRepository<Comment, String> {
    List<Comment> findByPostIdOrderByCreatedAtAsc(String postId);
    Comment findFirstByPostIdOrderByCreatedAtDesc(String postId);
    long countByPostId(String postId);
}
