package com.cdac.eprashikshan.controller;

import com.cdac.eprashikshan.entity.*;
import com.cdac.eprashikshan.model.PostType;
import com.cdac.eprashikshan.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/community")
@CrossOrigin(origins = "http://localhost:5173")
public class CommunityController {

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CommentRepository commentRepository;

    @Autowired
    private PollOptionRepository pollOptionRepository;

    // --- 1. GET FEED ---
    @GetMapping("/posts")
    public List<Post> getAllPosts() {
        return postRepository.findAllByOrderByCreatedAtDesc();
    }

    // --- 2. CREATE POST ---
    @PostMapping("/posts/create")
    public ResponseEntity<?> createPost(@RequestBody Map<String, Object> payload) {
        String username = (String) payload.get("username");
        String content = (String) payload.get("content");
        String typeStr = (String) payload.get("type");
        String imagePath = (String) payload.get("imagePath");
        List<String> options = (List<String>) payload.get("pollOptions");

        User author = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Post post = new Post();
        post.setAuthor(author);
        post.setContent(content);
        post.setImagePath(imagePath);
        post.setType(PostType.valueOf(typeStr));

        if (PostType.POLL.name().equals(typeStr) && options != null) {
            for (String optText : options) {
                PollOption po = new PollOption();
                po.setOptionText(optText);
                po.setPost(post);
                post.getPollOptions().add(po);
            }
        }

        return ResponseEntity.ok(postRepository.save(post));
    }

    // --- 3. ADD COMMENT ---
    @PostMapping("/posts/{postId}/comment")
    public ResponseEntity<?> addComment(@PathVariable Long postId, @RequestBody Map<String, String> payload) {
        String username = payload.get("username");
        String content = payload.get("content");
        String imagePath = payload.get("imagePath");

        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));
        User author = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Comment comment = new Comment();
        comment.setPost(post);
        comment.setAuthor(author);
        comment.setContent(content);
        comment.setImagePath(imagePath);

        return ResponseEntity.ok(commentRepository.save(comment));
    }

    // --- 4. MARK RESOLVED ---
    @PutMapping("/comments/{commentId}/accept")
    public ResponseEntity<?> acceptAnswer(@PathVariable Long commentId) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));

        comment.setAcceptedAnswer(true);
        commentRepository.save(comment);

        Post post = comment.getPost();
        post.setResolved(true);
        postRepository.save(post);

        return ResponseEntity.ok("Answer accepted");
    }

    // --- 5. VOTE ON POLL ---
    @PostMapping("/poll/{optionId}/vote")
    public ResponseEntity<?> voteOnPoll(@PathVariable Long optionId, @RequestParam String username) {
        PollOption option = pollOptionRepository.findById(optionId)
                .orElseThrow(() -> new RuntimeException("Option not found"));

        User voter = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Check for double voting
        Post parentPost = option.getPost();
        boolean alreadyVoted = parentPost.getPollOptions().stream()
                .anyMatch(opt -> opt.getVotes().contains(voter));

        if (alreadyVoted) {
            return ResponseEntity.badRequest().body("You have already voted!");
        }

        option.getVotes().add(voter);
        pollOptionRepository.save(option);

        return ResponseEntity.ok("Vote recorded");
    }
}