# CodeROB with Git and Project Integration

import git
import os
from pathlib import Path

class WorkflowCodeROB(CodeROBDesktop):
    def __init__(self):
        super().__init__()
        self.project_root = self.find_git_root()
        self.context_files = []
        
    def find_git_root(self):
        """Find the root of current git project"""
        try:
            repo = git.Repo('.', search_parent_directories=True)
            return repo.working_dir
        except:
            return os.getcwd()
    
    def load_project_context(self):
        """Automatically load relevant project files as context"""
        important_files = [
            "package.json", "hardhat.config.js", "foundry.toml",
            "README.md", "contracts/*.sol", "src/*.py"
        ]
        
        context = "Project Context:\n"
        for pattern in important_files:
            files = list(Path(self.project_root).glob(pattern))
            for file in files[:5]:  # Limit to avoid token overflow
                try:
                    with open(file, 'r') as f:
                        content = f.read()[:1000]  # First 1000 chars
                        context += f"\n{file.name}:\n{content}...\n"
                except:
                    pass
        return context
    
    def commit_suggestion(self):
        """Suggest commit message based on changes"""
        try:
            repo = git.Repo(self.project_root)
            diff = repo.git.diff('--cached')
            
            prompt = f"""
            Based on these git changes, suggest a good commit message:
            
            {diff[:2000]}
            
            Follow conventional commits format (feat:, fix:, docs:, etc.)
            """
            return self.query_model(prompt)
        except Exception as e:
            return f"Error: {e}"
    
    def code_review_diff(self):
        """Review recent changes"""
        try:
            repo = git.Repo(self.project_root)
            diff = repo.git.diff('HEAD~1')
            
            prompt = f"""
            Review this code diff for:
            - Code quality issues
            - Potential bugs
            - Security concerns
            - Best practice violations
            
            {diff[:3000]}
            """
            return self.query_model(prompt)
        except Exception as e:
            return f"Error: {e}"