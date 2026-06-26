-- Insert Categories
insert into categories (id, name) values 
  ('11111111-1111-1111-1111-111111111111', 'Frontend Engineering'),
  ('22222222-2222-2222-2222-222222222222', 'Backend Engineering'),
  ('33333333-3333-3333-3333-333333333333', 'Behavioral')
on conflict (name) do nothing;

-- Insert basic questions (Embeddings would realistically be computed by the backend or a script, leaving them null here or providing dummy vectors)
insert into questions (category_id, question_text, difficulty) values
  ('11111111-1111-1111-1111-111111111111', 'Can you explain the virtual DOM in React and why it is useful?', 'junior'),
  ('11111111-1111-1111-1111-111111111111', 'How would you approach optimizing a complex React application that is suffering from unnecessary re-renders?', 'senior'),
  ('22222222-2222-2222-2222-222222222222', 'Explain the difference between SQL and NoSQL databases. When would you choose one over the other?', 'mid'),
  ('22222222-2222-2222-2222-222222222222', 'How do you design a rate limiter for an API?', 'senior'),
  ('33333333-3333-3333-3333-333333333333', 'Tell me about a time you had a conflict with a team member. How did you resolve it?', 'mid')
;
