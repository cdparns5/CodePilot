# rob_offline/main.py
import os
import json
import hashlib
import secrets
import time
from datetime import datetime
from typing import Dict, List, Optional

class OfflineROB:
    def __init__(self):
        self.data_dir = "rob_data"
        self.history_file = os.path.join(self.data_dir, "conversation_history.json")
        self.portfolio_file = os.path.join(self.data_dir, "portfolio.json")
        self.transactions_file = os.path.join(self.data_dir, "transactions.json")
        self.wallets_file = os.path.join(self.data_dir, "wallets.json")
        
        self.history = []
        self.portfolio = {}
        self.transactions = []
        self.wallets = {}
        
        self.crypto_prices = {
            "BTC": 45000.00, "ETH": 3200.00, "ADA": 1.20, "DOT": 25.00,
            "SOL": 100.00, "MATIC": 0.85, "LINK": 15.00, "AVAX": 35.00,
            "ATOM": 12.00, "XRP": 0.60, "LTC": 150.00, "BCH": 400.00
        }
        
    def initialize(self):
        """Initialize offline ROB"""
        print("🔧 Initializing Offline ROB...")
        
        # Create data directory
        if not os.path.exists(self.data_dir):
            os.makedirs(self.data_dir)
            print(f"📁 Created data directory: {self.data_dir}")
        
        # Load all data
        self.load_all_data()
        
        print("✅ Offline ROB initialized successfully")
        return True
    
    def load_all_data(self):
        """Load all data files"""
        self.load_json_file(self.history_file, "history")
        self.load_json_file(self.portfolio_file, "portfolio")
        self.load_json_file(self.transactions_file, "transactions")
        self.load_json_file(self.wallets_file, "wallets")
    
    def load_json_file(self, filepath, attribute_name):
        """Load JSON data from file"""
        try:
            with open(filepath, "r") as f:
                data = json.load(f)
                setattr(self, attribute_name, data)
            print(f"📂 Loaded {attribute_name}")
        except FileNotFoundError:
            print(f"🆕 No existing {attribute_name} found - starting fresh")
        except json.JSONDecodeError:
            print(f"⚠️  Corrupted {attribute_name} file - starting fresh")
    
    def save_json_file(self, data, filepath):
        """Save data to JSON file"""
        try:
            with open(filepath, "w") as f:
                json.dump(data, f, indent=2)
        except Exception as e:
            print(f"⚠️  Could not save data: {e}")
    
    def add_to_history(self, role, content):
        """Add message to conversation history"""
        self.history.append({
            "role": role,
            "content": content,
            "timestamp": datetime.now().isoformat()
        })
        self.save_json_file(self.history, self.history_file)
    
    def generate_wallet_address(self, crypto_type="BTC"):
        """Generate a mock wallet address for testing"""
        if crypto_type == "BTC":
            # Mock Bitcoin address format
            random_bytes = secrets.token_bytes(20)
            return "1" + hashlib.sha256(random_bytes).hexdigest()[:33]
        elif crypto_type == "ETH":
            # Mock Ethereum address format
            random_bytes = secrets.token_bytes(20)
            return "0x" + random_bytes.hex()
        else:
            # Generic format
            return f"{crypto_type}_{secrets.token_hex(16)}"
    
    def create_wallet(self, name, crypto_type="BTC"):
        """Create a new wallet"""
        wallet_id = f"{name}_{crypto_type}_{int(time.time())}"
        address = self.generate_wallet_address(crypto_type)
        
        self.wallets[wallet_id] = {
            "name": name,
            "type": crypto_type,
            "address": address,
            "balance": 0.0,
            "created": datetime.now().isoformat()
        }
        
        self.save_json_file(self.wallets, self.wallets_file)
        return wallet_id, address
    
    def add_to_portfolio(self, crypto, amount, price_per_unit):
        """Add cryptocurrency to portfolio"""
        if crypto in self.portfolio:
            # Calculate weighted average price
            current_value = self.portfolio[crypto]["amount"] * self.portfolio[crypto]["avg_price"]
            new_value = amount * price_per_unit
            total_amount = self.portfolio[crypto]["amount"] + amount
            avg_price = (current_value + new_value) / total_amount
            
            self.portfolio[crypto]["amount"] = total_amount
            self.portfolio[crypto]["avg_price"] = avg_price
        else:
            self.portfolio[crypto] = {
                "amount": amount,
                "avg_price": price_per_unit,
                "first_purchase": datetime.now().isoformat()
            }
        
        # Record transaction
        transaction = {
            "type": "buy",
            "crypto": crypto,
            "amount": amount,
            "price": price_per_unit,
            "total": amount * price_per_unit,
            "timestamp": datetime.now().isoformat()
        }
        self.transactions.append(transaction)
        
        # Save data
        self.save_json_file(self.portfolio, self.portfolio_file)
        self.save_json_file(self.transactions, self.transactions_file)
    
    def get_portfolio_summary(self):
        """Get portfolio summary"""
        if not self.portfolio:
            return "📊 Your portfolio is empty"
        
        summary = "📊 Portfolio Summary:\n" + "="*30 + "\n"
        total_value = 0
        
        for crypto, data in self.portfolio.items():
            current_price = self.crypto_prices.get(crypto, data["avg_price"])
            value = data["amount"] * current_price
            profit_loss = (current_price - data["avg_price"]) * data["amount"]
            profit_loss_pct = ((current_price - data["avg_price"]) / data["avg_price"]) * 100
            
            status = "📈" if profit_loss > 0 else "📉" if profit_loss < 0 else "➡️"
            
            summary += f"{crypto}: {data['amount']:.8f} coins\n"
            summary += f"  💰 Value: ${value:.2f}\n"
            summary += f"  {status} P/L: ${profit_loss:.2f} ({profit_loss_pct:+.2f}%)\n\n"
            
            total_value += value
        
        summary += f"🏆 Total Portfolio Value: ${total_value:.2f}"
        return summary
    
    def get_crypto_price(self, crypto):
        """Get cryptocurrency price"""
        crypto = crypto.upper()
        if crypto in self.crypto_prices:
            return f"💰 {crypto}: ${self.crypto_prices[crypto]:,.2f}"
        else:
            return f"❌ Price not available for {crypto}"
    
    def calculate_merkle_root(self, data_blocks):
        """Calculate Merkle root for given data blocks"""
        if not data_blocks:
            return "❌ No data blocks provided"
        
        # Convert data to hashes
        hashes = [hashlib.sha256(str(block).encode()).hexdigest() for block in data_blocks]
        
        print(f"🌱 Leaf hashes:")
        for i, hash_val in enumerate(hashes):
            print(f"  Block {i+1}: {hash_val[:16]}...")
        
        # Build Merkle tree
        while len(hashes) > 1:
            new_level = []
            # Pair up hashes
            for i in range(0, len(hashes), 2):
                if i + 1 < len(hashes):
                    combined = hashes[i] + hashes[i + 1]
                else:
                    combined = hashes[i] + hashes[i]  # Duplicate if odd number
                
                new_hash = hashlib.sha256(combined.encode()).hexdigest()
                new_level.append(new_hash)
            
            hashes = new_level
            print(f"🌿 Level hashes: {[h[:16] + '...' for h in hashes]}")
        
        return f"🌳 Merkle Root: {hashes[0]}"
    
    def show_help(self):
        """Show help information"""
        help_text = """
🤖 Offline ROB - Your Local Crypto Assistant

📊 PORTFOLIO COMMANDS:
• portfolio - Show portfolio summary
• buy <crypto> <amount> <price> - Add to portfolio
• price <crypto> - Get crypto price
• transactions - Show transaction history

💼 WALLET COMMANDS:
• create wallet <name> <type> - Create new wallet
• wallets - List all wallets

🔐 CRYPTO UTILITIES:
• merkle <data1,data2,data3> - Calculate Merkle root
• hash <text> - Calculate SHA256 hash
• address <type> - Generate wallet address

📋 GENERAL COMMANDS:
• help - Show this help
• history - Show conversation history
• clear - Clear conversation history
• export - Export all data
• quit - Exit ROB

💡 EXAMPLES:
• buy BTC 0.1 45000
• price ETH
• merkle transaction1,transaction2,transaction3
• create wallet MyWallet BTC
"""
        print(help_text)
    
    def process_command(self, user_input):
        """Process user commands"""
        parts = user_input.lower().strip().split()
        command = parts[0] if parts else ""
        
        if command == "help":
            self.show_help()
            
        elif command == "portfolio":
            response = self.get_portfolio_summary()
            print(f"🤖 ROB: {response}")
            
        elif command == "buy" and len(parts) >= 4:
            try:
                crypto = parts[1].upper()
                amount = float(parts[2])
                price = float(parts[3])
                self.add_to_portfolio(crypto, amount, price)
                response = f"✅ Added {amount} {crypto} to portfolio at ${price:.2f} each"
                print(f"🤖 ROB: {response}")
            except ValueError:
                print("❌ ROB: Invalid buy command format. Use: buy <crypto> <amount> <price>")
                
        elif command == "price" and len(parts) >= 2:
            crypto = parts[1]
            response = self.get_crypto_price(crypto)
            print(f"🤖 ROB: {response}")
            
        elif command == "transactions":
            if not self.transactions:
                response = "📝 No transactions recorded yet"
            else:
                response = "📝 Recent Transactions:\n" + "="*25 + "\n"
                for tx in self.transactions[-10:]:  # Show last 10
                    response += f"{tx['type'].upper()}: {tx['amount']} {tx['crypto']} @ ${tx['price']:.2f}\n"
            print(f"🤖 ROB: {response}")
            
        elif command == "create" and len(parts) >= 4 and parts[1] == "wallet":
            name = parts[2]
            crypto_type = parts[3].upper()
            wallet_id, address = self.create_wallet(name, crypto_type)
            response = f"🏦 Created wallet '{name}' for {crypto_type}\n📍 Address: {address}"
            print(f"🤖 ROB: {response}")
            
        elif command == "wallets":
            if not self.wallets:
                response = "🏦 No wallets created yet"
            else:
                response = "🏦 Your Wallets:\n" + "="*20 + "\n"
                for wallet_id, wallet in self.wallets.items():
                    response += f"{wallet['name']} ({wallet['type']})\n"
                    response += f"  📍 {wallet['address'][:20]}...\n"
                    response += f"  💰 Balance: {wallet['balance']}\n\n"
            print(f"🤖 ROB: {response}")
            
        elif command == "merkle" and len(parts) >= 2:
            data_str = " ".join(parts[1:])
            data_blocks = [item.strip() for item in data_str.split(",")]
            response = self.calculate_merkle_root(data_blocks)
            print(f"🤖 ROB: {response}")
            
        elif command == "hash" and len(parts) >= 2:
            text = " ".join(parts[1:])
            hash_result = hashlib.sha256(text.encode()).hexdigest()
            response = f"🔐 SHA256: {hash_result}"
            print(f"🤖 ROB: {response}")
            
        elif command == "address" and len(parts) >= 2:
            crypto_type = parts[1].upper()
            address = self.generate_wallet_address(crypto_type)
            response = f"📍 Generated {crypto_type} address: {address}"
            print(f"🤖 ROB: {response}")
            
        elif command == "history":
            if not self.history:
                response = "📝 No conversation history yet"
            else:
                response = "📜 Recent conversation:\n" + "="*25 + "\n"
                for msg in self.history[-10:]:  # Show last 10
                    role_icon = "👤" if msg["role"] == "user" else "🤖"
                    response += f"{role_icon} {msg['content'][:80]}...\n"
            print(f"🤖 ROB: {response}")
            
        elif command == "clear":
            self.history = []
            self.save_json_file(self.history, self.history_file)
            print("🤖 ROB: 🧹 Conversation history cleared")
            
        elif command == "export":
            export_data = {
                "portfolio": self.portfolio,
                "transactions": self.transactions,
                "wallets": self.wallets,
                "export_date": datetime.now().isoformat()
            }
            export_file = os.path.join(self.data_dir, f"export_{int(time.time())}.json")
            self.save_json_file(export_data, export_file)
            print(f"🤖 ROB: 📤 Data exported to {export_file}")
            
        else:
            print("🤖 ROB: 🤔 I didn't understand that command. Type 'help' for available commands.")
    
    def run(self):
        """Main execution loop"""
        if not self.initialize():
            return
        
        print("\n" + "="*60)
        print("🤖 Offline ROB is ready!")
        print("💾 All data stored locally - no internet required")
        print("💡 Type 'help' for commands or 'quit' to exit")
        print("="*60 + "\n")
        
        while True:
            try:
                user_input = input("👤 You: ").strip()
                
                if not user_input:
                    continue
                
                if user_input.lower() in {"quit", "exit", "bye"}:
                    print("👋 ROB: Goodbye! All data has been saved locally.")
                    break
                
                self.add_to_history("user", user_input)
                self.process_command(user_input)
                
            except KeyboardInterrupt:
                print("\n👋 ROB: Session ended. All data saved!")
                break
            except Exception as e:
                print(f"❌ Unexpected error: {e}")
                continue

def main():
    """Entry point"""
    rob = OfflineROB()
    rob.run()

if __name__ == "__main__":
    main()


# rob_offline/requirements.txt
# No external dependencies required!
# This version runs on Python standard library only


# rob_offline/README.md
# Offline ROB - Local Crypto Assistant

A fully offline cryptocurrency portfolio manager and crypto utility toolkit.

## Features

### 📊 Portfolio Management
- Track cryptocurrency holdings
- Calculate profit/loss
- Transaction history
- Portfolio summaries

### 💼 Wallet Management  
- Generate mock wallet addresses
- Create and manage multiple wallets
- Support for BTC, ETH, and custom formats

### 🔐 Crypto Utilities
- Merkle tree root calculation
- SHA256 hashing
- Address generation
- Data verification tools

### 💾 Local Storage
- All data stored locally in JSON files
- No internet connection required
- Conversation history persistence
- Data export functionality

## Setup

1. No dependencies needed - uses Python standard library only!
2. Run: `python main.py`
3. All data stored in `rob_data/` directory

## Commands

### Portfolio
- `portfolio` - Show portfolio summary
- `buy BTC 0.1 45000` - Add crypto to portfolio
- `price ETH` - Get crypto price
- `transactions` - Show transaction history

### Wallets
- `create wallet MyWallet BTC` - Create new wallet
- `wallets` - List all wallets
- `address BTC` - Generate address

### Utilities
- `merkle tx1,tx2,tx3` - Calculate Merkle root
- `hash hello world` - SHA256 hash
- `export` - Export all data

### General
- `help` - Show all commands
- `history` - Show conversation
- `clear` - Clear history
- `quit` - Exit

## Data Files

All data stored in `rob_data/`:
- `conversation_history.json` - Chat history
- `portfolio.json` - Your crypto holdings
- `transactions.json` - Transaction records
- `wallets.json` - Wallet information
- `export_*.json` - Data backups

Perfect for testing, learning, or offline crypto management!