-- 003_dsa_pivot.sql

-- 1. Drop existing check constraints on difficulty
ALTER TABLE questions DROP CONSTRAINT IF EXISTS questions_difficulty_check;
ALTER TABLE question_sets DROP CONSTRAINT IF EXISTS question_sets_difficulty_check;
ALTER TABLE sessions DROP CONSTRAINT IF EXISTS sessions_difficulty_check;

-- 2. Clear existing data (Prevents constraint violation)
TRUNCATE TABLE questions CASCADE;
TRUNCATE TABLE categories CASCADE;
TRUNCATE TABLE sessions CASCADE;
TRUNCATE TABLE question_sets CASCADE;

-- 3. Add new check constraints for easy, medium, hard
ALTER TABLE questions ADD CONSTRAINT questions_difficulty_check CHECK (difficulty IN ('easy', 'medium', 'hard'));
ALTER TABLE question_sets ADD CONSTRAINT question_sets_difficulty_check CHECK (difficulty IN ('easy', 'medium', 'hard'));
ALTER TABLE sessions ADD CONSTRAINT sessions_difficulty_check CHECK (difficulty IN ('easy', 'medium', 'hard'));

-- 4. Insert DSA Category
INSERT INTO categories (id, name) VALUES 
  ('44444444-4444-4444-4444-444444444444', 'Data Structures and Algorithms');

-- 5. Insert LeetCode Seed Questions
INSERT INTO questions (category_id, question_text, difficulty) VALUES
  -- EASY (5 questions)
  ('44444444-4444-4444-4444-444444444444', 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. (Two Sum)', 'easy'),
  ('44444444-4444-4444-4444-444444444444', 'Given a string s containing just the characters "(", ")", "{", "}", "[" and "]", determine if the input string is valid. (Valid Parentheses)', 'easy'),
  ('44444444-4444-4444-4444-444444444444', 'Merge two sorted linked lists and return it as a sorted list. The list should be made by splicing together the nodes of the first two lists. (Merge Two Sorted Lists)', 'easy'),
  ('44444444-4444-4444-4444-444444444444', 'You are given an array prices where prices[i] is the price of a given stock on the ith day. You want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock. (Best Time to Buy and Sell Stock)', 'easy'),
  ('44444444-4444-4444-4444-444444444444', 'Given the roots of two binary trees p and q, write a function to check if they are the same or not. (Same Tree)', 'easy'),

  -- MEDIUM (5 questions)
  ('44444444-4444-4444-4444-444444444444', 'Given an array of integers nums, calculate the pivot index of this array. (Find Pivot Index)', 'medium'),
  ('44444444-4444-4444-4444-444444444444', 'Given a string s, find the length of the longest substring without repeating characters. (Longest Substring Without Repeating Characters)', 'medium'),
  ('44444444-4444-4444-4444-444444444444', 'Given an array nums of n integers, return an array of all the unique quadruplets [nums[a], nums[b], nums[c], nums[d]] such that they sum up to target. (4Sum)', 'medium'),
  ('44444444-4444-4444-4444-444444444444', 'Given a binary tree, find the lowest common ancestor (LCA) of two given nodes in the tree. (Lowest Common Ancestor of a Binary Tree)', 'medium'),
  ('44444444-4444-4444-4444-444444444444', 'Given an m x n 2D binary grid grid which represents a map of 1s (land) and 0s (water), return the number of islands. (Number of Islands)', 'medium'),

  -- HARD (5 questions)
  ('44444444-4444-4444-4444-444444444444', 'Given an array of integers heights representing the histogram bar height where the width of each bar is 1, return the area of the largest rectangle in the histogram. (Largest Rectangle in Histogram)', 'hard'),
  ('44444444-4444-4444-4444-444444444444', 'Given an unsorted integer array nums, return the smallest missing positive integer. You must implement an algorithm that runs in O(n) time and uses O(1) auxiliary space. (First Missing Positive)', 'hard'),
  ('44444444-4444-4444-4444-444444444444', 'You are given an array of k linked-lists lists, each linked-list is sorted in ascending order. Merge all the linked-lists into one sorted linked-list and return it. (Merge k Sorted Lists)', 'hard'),
  ('44444444-4444-4444-4444-444444444444', 'Given a string s, return the minimum number of cuts needed to partition s such that every substring is a palindrome. (Palindrome Partitioning II)', 'hard'),
  ('44444444-4444-4444-4444-444444444444', 'Given a matrix and a target, return the number of non-empty submatrices that sum to target. (Number of Submatrices That Sum to Target)', 'hard')
;
