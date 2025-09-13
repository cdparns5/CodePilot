# UltimateCodeROB - Supporting Methods for Maximum Capability

    def security_scan(self, code: str) -> Dict:
        """Comprehensive security analysis"""
        security_checks = {
            'solidity': [
                'reentrancy', 'integer_overflow', 'access_control', 
                'unchecked_call', 'gas_limit', 'timestamp_dependence'
            ],
            'python': [
                'sql_injection', 'xss', 'path_traversal', 'unsafe_deserialization'
            ],
            'javascript': [
                'prototype_pollution', 'eval_injection', 'regex_dos'
            ]
        }
        
        language = self.detect_language_in_query(code)
        relevant_checks = security_checks.get(language, [])
        
        prompt = f"""
        Perform comprehensive security analysis on this {language} code.
        
        Check for: {', '.join(relevant_checks)}
        
        For each issue found, provide:
        1. Exact line number
        2. Risk level (Critical/High/Medium/Low)
        3. Explanation of the vulnerability
        4. Specific fix recommendation
        
        Code:
        {code}
        """
        
        return self.query_model(prompt, self.models["security"])
    
    def performance_analysis(self, code: str) -> str:
        """Deep performance analysis"""
        prompt = f"""
        Analyze this code for performance optimizations:
        
        1. Time complexity issues
        2. Memory usage optimization
        3. Gas optimization (if Solidity)
        4. Database query optimization
        5. Caching opportunities
        6. Algorithmic improvements
        
        Provide specific line-by-line recommendations:
        
        {code}
        """
        return self.query_model(prompt, self.models["coding"])
    
    def quality_analysis(self, code: str) -> str:
        """Code quality assessment"""
        prompt = f"""
        Assess code quality and provide improvement suggestions:
        
        1. Readability and clarity
        2. Maintainability
        3. Following best practices
        4. Code organization
        5. Error handling
        6. Documentation quality
        
        Rate each aspect 1-10 and provide specific improvements:
        
        {code}
        """
        return self.query_model(prompt, self.models["coding"])
    
    def suggest_tests(self, code: str) -> str:
        """Generate comprehensive test suggestions"""
        language = self.detect_language_in_query(code)
        
        prompt = f"""
        Generate comprehensive test cases for this {language} code:
        
        1. Unit tests for each function
        2. Integration tests
        3. Edge cases and error conditions
        4. Performance tests
        5. Security test cases
        
        Provide actual test code, not just descriptions:
        
        {code}
        """
        return self.query_model(prompt, self.models["coding"])
    
    def auto_refactor(self, code: str, refactor_type: str = "general") -> str:
        """Intelligent code refactoring"""
        prompt = f"""
        Refactor this code for {refactor_type} improvement:
        
        Focus areas:
        - Extract reusable functions
        - Reduce complexity
        - Improve naming
        - Remove duplication
        - Enhance error handling
        
        Provide the refactored code with explanations:
        
        {code}
        """
        return self.query_model(prompt, self.models["coding"])
    
    def generate_documentation(self, code: str) -> str:
        """Auto-generate comprehensive documentation"""
        prompt = f"""
        Generate complete documentation for this code:
        
        1. Overview and purpose
        2. Function/method documentation
        3. Parameter descriptions
        4. Return value documentation
        5. Usage examples
        6. Error handling
        7. Security considerations
        8. Performance notes
        
        {code}
        """
        return self.query_model(prompt, self.models["coding"])
    
    def code_translation(self, code: str, from_lang: str, to_lang: str) -> str:
        """Advanced cross-language code translation"""
        prompt = f"""
        Translate this {from_lang} code to {to_lang}:
        
        Requirements:
        1. Maintain exact functionality
        2. Follow {to_lang} best practices
        3. Use appropriate {to_lang} libraries
        4. Include error handling
        5. Add comments explaining translation choices
        
        Original {from_lang} code:
        {code}
        """
        return self.query_model(prompt, self.models["reasoning"])
    
    def architectural_analysis(self, project_structure: Dict) -> str:
        """High-level architectural analysis"""
        prompt = f"""
        Analyze this project architecture and provide recommendations:
        
        Project structure:
        {json.dumps(project_structure, indent=2)}
        
        Analyze:
        1. Overall architecture patterns
        2. Separation of concerns
        3. Scalability considerations
        4. Security architecture
        5. Testing strategy
        6. Deployment considerations
        
        Provide specific improvement recommendations.
        """
        return self.query_model(prompt, self.models["reasoning"])
    
    def suggest_followups(self, user_query: str, response: str) -> List[str]:
        """Suggest intelligent follow-up questions"""
        prompt = f"""
        Based on this conversation, suggest 3 helpful follow-up questions:
        
        User asked: {user_query}
        Response given: {response[:500]}...
        
        Suggest follow-ups that would:
        1. Deepen understanding
        2. Address practical implementation
        3. Cover potential issues or edge cases
        
        Return only the 3 questions, one per line.
        """
        
        suggestions = self.query_model(prompt, self.models["speed"])
        return [s.strip() for s in suggestions.split('\n') if s.strip()][:3]
    
    def learn_from_interaction(self, query: str, response: str, analysis: Dict):
        """Machine learning from user interactions"""
        interaction = {
            'query': query,
            'response_length': len(response),
            'analysis': analysis,
            'timestamp': datetime.now().isoformat(),
            'satisfaction': 'pending'  # Could be updated with user feedback
        }
        
        # Store in user patterns for future optimization
        if 'interactions' not in self.user_patterns:
            self.user_patterns['interactions'] = []
        
        self.user_patterns['interactions'].append(interaction)
        
        # Keep only recent interactions
        if len(self.user_patterns['interactions']) > 1000:
            self.user_patterns['interactions'] = self.user_patterns['interactions'][-1000:]
    
    def save_everything(self):
        """Save all learned data and context"""
        try:
            # Save conversation history
            self.save_history()
            
            # Save user patterns
            with open("user_patterns.json", "w") as f:
                json.dump(self.user_patterns, f, indent=2)
            
            # Save project context cache
            with open("project_context_cache.json", "w") as f:
                json.dump(self.project_context, f, indent=2)
                
            self.console.print("💾 All data saved successfully!", style="green")
        except Exception as e:
            self.console.print(f"⚠️ Save error: {e}", style="yellow")