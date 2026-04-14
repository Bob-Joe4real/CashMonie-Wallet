/**
 * CASH MONIE - AURORA MASTER ENGINE (V3.1)
 * Managed by De-Joe Tech for De-Wise Learning Field Institute
 */

// 1. DATA INITIALIZATION
const currentAcc = localStorage.getItem('currentUser');
// We use 'let' so we can refresh the data object without reloading the page
let userData = JSON.parse(localStorage.getItem('user_' + currentAcc)) || null;

const AURORA_CONFIG = {
    CURRENCY: "₦",
    FX_RATE: 1400.00
};

// 2. THE CORE ENGINE
const Aurora = {
    // REFRESH DATA: Pulls latest data from storage to keep balance accurate
    syncData: function() {
        userData = JSON.parse(localStorage.getItem('user_' + currentAcc));
    },

    // UI Refresh: Updates balances and names globally
    refreshUI: function() {
        this.syncData(); // Get fresh data before updating UI
        if (!userData) return;

        const balanceIDs = ['currentBalDisp', 'vaultBal', 'headerBal', 'mainBalance', 'displayBal', 'rAmt'];
        balanceIDs.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                // If it's the receipt amount, we don't format it here (receipt.html handles that)
                if(id !== 'rAmt') {
                   el.innerText = AURORA_CONFIG.CURRENCY + userData.balance.toLocaleString(undefined, {minimumFractionDigits: 2});
                }
            }
        });

        const nameElements = document.querySelectorAll('.user-name, #displayUserName, #infoName');
        nameElements.forEach(el => {
            el.innerText = userData.username;
        });

        const accElements = document.querySelectorAll('.user-acc, #displayAcc, #infoAcc');
        accElements.forEach(el => {
            el.innerText = (el.id === 'displayAcc') ? "Acc: " + currentAcc : currentAcc;
        });
    },

    // Deduction Logic: Used by Airtime, Data, and Transfers
    processDebit: function(title, amount, recipient = "Aurora User") {
        this.syncData(); 
        if (!userData) return false;
        const amt = parseFloat(amount);

        if (userData.balance < amt) {
            alert("❌ INSUFFICIENT VAULT LIQUIDITY");
            return false;
        }

        // 1. Subtract Money
        userData.balance -= amt;

        // 2. Create Transaction Object with FULL TIMESTAMP
        const now = new Date();
        const newTx = {
            type: "Debit",
            title: title,
            amount: amt,
            // Format: 09 Apr, 02:30 PM
            date: now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) + ", " + 
                  now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: "Successful",
            recipient: recipient,
            ref: "AUR-" + Math.floor(Math.random() * 90000000 + 10000000)
        };

        // 3. Update History Array
        if (!userData.transactions) userData.transactions = [];
        userData.transactions.unshift(newTx); 

        // 4. Save to LocalStorage
        localStorage.setItem('user_' + currentAcc, JSON.stringify(userData));
        localStorage.setItem('lastReceipt', JSON.stringify(newTx));
        
        return true;
    },

    // NEW: SMS & Share Utility (Call this from any success screen)
    notifyRecipient: function(phone, amount, type) {
        const msg = `💎 AURORA ALERT\nAmt: ₦${amount.toLocaleString()}\nType: ${type}\nFrom: ${currentAcc}\nStatus: SUCCESS`;
        
        if (navigator.share) {
            navigator.share({ title: 'Payment Proof', text: msg });
        } else {
            window.location.href = `sms:${phone}?body=${encodeURIComponent(msg)}`;
        }
    },

    // Security PIN System
    Security: {
        tempPin: "",
        init: function() {
            if (!currentAcc) return;
            if (sessionStorage.getItem('unlocked') === 'true') {
                const lock = document.getElementById('securityLock');
                if(lock) lock.style.display = 'none';
                return;
            }
            this.renderPad();
        },

        renderPad: function() {
            const pad = document.getElementById('numpad');
            if(!pad) return;
            pad.innerHTML = "";
            for (let i = 1; i <= 9; i++) {
                pad.innerHTML += `<div class="num-btn" onclick="Aurora.Security.press('${i}')">${i}</div>`;
            }
            pad.innerHTML += `<div class="num-btn" style="border:none; color:#8E9AAF" onclick="Aurora.Security.clear()">C</div>`;
            pad.innerHTML += `<div class="num-btn" onclick="Aurora.Security.press('0')">0</div>`;
            pad.innerHTML += `<div class="num-btn" style="border:none; color:#FF5E5E" onclick="Aurora.logout()">⎋</div>`;
        },

        press: function(num) {
            if (this.tempPin.length < 4) {
                this.tempPin += num;
                this.updateDots();
            }
            if (this.tempPin.length === 4) {
                this.validate();
            }
        },

        updateDots: function() {
            const dots = document.querySelectorAll('.pin-dot');
            dots.forEach((dot, index) => {
                dot.classList.toggle('filled', index < this.tempPin.length);
            });
        },

        validate: function() {
            if (this.tempPin === userData.pin) {
                sessionStorage.setItem('unlocked', 'true');
                const lock = document.getElementById('securityLock');
                if(lock) {
                    lock.style.opacity = '0';
                    setTimeout(() => lock.style.display = 'none', 300);
                }
            } else {
                const msg = document.getElementById('lockMsg');
                if(msg) msg.innerText = "INVALID SECURE PIN";
                this.clear();
                setTimeout(() => { if(msg) msg.innerText = "ENTER PIN TO UNLOCK"; }, 1500);
            }
        },

        clear: function() {
            this.tempPin = "";
            this.updateDots();
        }
    },

    logout: function() {
        localStorage.removeItem('currentUser');
        sessionStorage.removeItem('unlocked');
        window.location.href = 'index.html';
    }
};

// 3. GLOBAL AUTO-BOOT
document.addEventListener('DOMContentLoaded', () => {
    Aurora.refreshUI();
    if(Aurora.Security) Aurora.Security.init();

    // Greeting Logic
    const greetingEl = document.getElementById('timeGreeting') || document.getElementById('greetingText');
    if (greetingEl) {
        const hour = new Date().getHours();
        let greeting = (hour >= 5 && hour < 12) ? "Good Morning" : (hour >= 12 && hour < 17) ? "Good Afternoon" : "Good Evening";
        greetingEl.innerText = greeting + (greetingEl.id === 'timeGreeting' ? "," : "");
    }
});

// PREVENT RIGHT CLICK (APK FEEL)
document.addEventListener('contextmenu', e => e.preventDefault());
