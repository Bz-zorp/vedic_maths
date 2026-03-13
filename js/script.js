/**
 * script.js — Vedic Mathematics Website
 * Fixed & Enhanced: navigation, tabs, sutra modals, practice exercises, quiz.
 */

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initTabs();
    initSutraCards();
    initPracticeSection();
    initQuiz();
});

// ==========================================
// 1. Navigation & Smooth Scrolling
// ==========================================
function initNavigation() {
    const navMap = {
        'origins':      'origins',
        'sutras':       'sutras',
        'techniques':   'techniques',
        'applications': 'applications',
        'comparison':   'comparison',
        'figures':      'figures',
        'practice':     'practice',
        'quiz':         'quiz'
    };

    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            const text = link.textContent.trim().toLowerCase();
            const sectionKey = Object.keys(navMap).find(k => text.startsWith(k));
            const sectionId = navMap[sectionKey];
            const section = sectionId ? document.getElementById(sectionId) : null;

            if (section) {
                section.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // Active nav highlight on scroll
    const sections = document.querySelectorAll('section[id]');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;
                navLinks.forEach(link => {
                    const isMatch = link.textContent.trim().toLowerCase().startsWith(id);
                    link.classList.toggle('active', isMatch);
                });
            }
        });
    }, { rootMargin: '-20% 0px -60% 0px', threshold: 0 });

    sections.forEach(s => observer.observe(s));

    // Hero "Begin Reading" button
    const beginBtn = document.querySelector('[data-ocid="hero.primary_button"]');
    if (beginBtn) {
        beginBtn.addEventListener('click', () => {
            document.getElementById('origins')?.scrollIntoView({ behavior: 'smooth' });
        });
    }
}

// ==========================================
// 2. Tab System (Techniques & Practice)
// ==========================================
function initTabs() {
    const tabGroups = document.querySelectorAll('[data-slot="tabs"]');

    tabGroups.forEach(group => {
        const tabs   = group.querySelectorAll('[role="tab"]');
        const panels = group.querySelectorAll('[role="tabpanel"]');

        function activateTab(tab) {
            // Deactivate all
            tabs.forEach(t => {
                t.setAttribute('aria-selected', 'false');
                t.setAttribute('data-state', 'inactive');
            });
            panels.forEach(p => {
                p.hidden = true;
                p.setAttribute('data-state', 'inactive');
            });

            // Activate selected tab
            tab.setAttribute('aria-selected', 'true');
            tab.setAttribute('data-state', 'active');

            const panelId = tab.getAttribute('aria-controls');
            const panel   = document.getElementById(panelId);
            if (panel) {
                panel.hidden = false;
                panel.setAttribute('data-state', 'active');
            }
        }

        tabs.forEach(tab => {
            tab.addEventListener('click', () => activateTab(tab));
        });

        // Ensure default active tab is visually activated on load
        const activeTab = group.querySelector('[data-state="active"][role="tab"]');
        if (activeTab) activateTab(activeTab);
    });
}

// ==========================================
// 3. Sutra Cards — Modal / Detail View
// ==========================================
const sutraDetails = {
    1:  { sanskrit: 'एकाधिकेन पूर्वेण', transliteration: 'Ekadhikena Purvena', meaning: '"By one more than the previous one"', description: 'This sutra is used for squaring numbers ending in 5 and calculating recurring decimals. For any number ending in 5, the tens digit n is multiplied by (n+1), and 25 is appended.', example: '35² = 3×4 | 25 = 1225\n75² = 7×8 | 25 = 5625\n115² = 11×12 | 25 = 13225', use: 'Squaring numbers ending in 5, recurring decimals like 1/19.' },
    2:  { sanskrit: 'निखिलं नवतश्चरमं दशतः', transliteration: 'Nikhilam Navatashcaramam Dashatah', meaning: '"All from 9 and the last from 10"', description: 'Used for subtraction and multiplication of numbers near a base (10, 100, 1000…). Each digit is subtracted from 9 except the last, which is subtracted from 10. The "deficiency" from the base is used to simplify multiplication.', example: '98 × 97: deficits are 2, 3\nLeft: 98−3 = 95, Right: 2×3 = 06\nResult: 9506', use: 'Multiplication near bases of 10, 100, 1000.' },
    3:  { sanskrit: 'ऊर्ध्वतिर्यग्भ्याम्', transliteration: 'Urdhva-Tiryagbhyam', meaning: '"Vertically and Cross-wise"', description: 'The general multiplication formula applicable to all cases. Digits are multiplied vertically and crosswise simultaneously, yielding each digit of the product. This algorithm is so efficient it is used in modern VLSI chip multiplier designs.', example: '23 × 45:\nRight: 3×5=15 → write 5, carry 1\nMiddle: 2×5+3×4+1=23 → write 3, carry 2\nLeft: 2×4+2=10 → write 10\nResult: 1035', use: 'General multiplication, digital circuit design.' },
    4:  { sanskrit: 'परावर्त्य योजयेत्', transliteration: 'Paravartya Yojayet', meaning: '"Transpose and Apply"', description: 'This sutra governs division and solving linear equations. When dividing, the divisor coefficients are transposed (sign changes) and applied to the remainders. It is the Vedic counterpart of synthetic division.', example: '(x²+7x+6) ÷ (x+1):\nTranspose divisor: −1\nBring 1 down; 1×(−1)+7=6; 6×(−1)+6=0\nResult: x + 6', use: 'Polynomial division, linear/quadratic equations.' },
    5:  { sanskrit: 'शून्यं साम्यसमुच्चये', transliteration: 'Shunyam Saamyasamuccaye', meaning: '"When the sum is the same, that sum is zero"', description: 'When a common factor or the same sum appears on both sides of an equation, that factor is zero. This allows instant solution of certain types of equations without expanding.', example: '(x+3)(x+4) = (x+2)(x+5)\nBoth sides sum to x+7 → x+7=0 → x=−7', use: 'Solving equations with balanced sums instantly.' },
    6:  { sanskrit: 'आनुरूप्येण', transliteration: 'Anurupyena', meaning: '"Proportionately"', description: 'Used for ratio-based simplifications; if numbers are in proportion to each other, their operations can be scaled accordingly. Very useful when the multiplier or divisor is not near a standard base.', example: '41×41: not near 10,100… use 40 as working base\nDeficit: +1, +1\nLeft: 41+1=42×40=1680\nRight: 1×1=1\nResult: 1681', use: 'Multiplication with non-standard bases, ratios.' },
    7:  { sanskrit: 'संकलनव्यवकलनाभ्याम्', transliteration: 'Sankalana-vyavakalanabhyam', meaning: '"By addition and by subtraction"', description: 'Used to solve simultaneous linear equations by adding or subtracting the equations to eliminate variables and find values quickly.', example: '3x+4y=10 and 4x+3y=11\nAdd: 7x+7y=21 → x+y=3\nSubtract: x−y=1 → x=2, y=1', use: 'Simultaneous equations, addition/subtraction identities.' },
    8:  { sanskrit: 'पूरणापूरणाभ्याम्', transliteration: 'Puranapuranabhyam', meaning: '"By the completion or non-completion"', description: 'Completing the square or cube to simplify algebraic expressions. This sutra adds a suitable number to complete a perfect square or cube and then compensates for the addition.', example: 'Solve x²+6x+5=0\nComplete: (x+3)²−4=0\n(x+3)²=4 → x+3=±2 → x=−1 or x=−5', use: 'Completing the square, integration, quadratic solving.' },
    9:  { sanskrit: 'चलनकलनाभ्याम्', transliteration: 'Chalana-Kalanabhyam', meaning: '"Differences and Similarities"', description: 'Used for factorization by noticing differences and common structures in polynomial expressions. It helps locate factors by examining the differential calculus of the polynomial.', example: 'Factor x²−5x+6:\nDifferences: roots sum to 5, product to 6\nFactors: (x−2)(x−3)', use: 'Factorization of polynomials, HCF of expressions.' },
    10: { sanskrit: 'यावदूनम्', transliteration: 'Yavadunam', meaning: '"Whatever the extent of its deficiency"', description: 'Used for squaring numbers that are near a power of 10 base. The deficiency from the base is doubled and subtracted or added, then the square of the deficiency is appended.', example: '98² (base 100, deficit 2):\nLeft: 98−2=96\nRight: 2²=04\nResult: 9604', use: 'Squaring numbers close to 10, 100, 1000 etc.' },
    11: { sanskrit: 'व्यष्टिसमष्टिः', transliteration: 'Vyashtisamanstih', meaning: '"Part and Whole"', description: 'Relates the individual (vyashti) to the collective (samanstih). Used for factoring expressions by grouping — finding common parts within a whole expression.', example: 'Factor x³−3x²+3x−1:\nRecognize as (x−1)³', use: 'Factoring by grouping, recognizing special forms.' },
    12: { sanskrit: 'शेषाण्यङ्केन चरमेण', transliteration: 'Shesanyankena Charamena', meaning: '"The remainders by the last digit"', description: 'Used for expressing fractions as recurring decimals. The remainder at each stage of long division multiplied by the decimal multiplier yields the next digit.', example: '1/7 = 0.142857…\nEach remainder × 10 mod 7 gives the next digit in sequence.', use: 'Converting fractions to repeating decimals.' },
    13: { sanskrit: 'सोपान्त्यद्वयमन्त्यम्', transliteration: 'Sopaantyadvayamantyam', meaning: '"The ultimate and twice the penultimate"', description: 'Used to solve specific algebraic equations of the form where the last term equals twice the second-to-last. Enables instant factorization in these cases.', example: 'For equations like: 1/AB + 1/AC = 1/AD + 1/BC\nThe solution follows the pattern of ultimate and penultimate terms.', use: 'Specific algebraic equations, partial fractions.' },
    14: { sanskrit: 'एकन्यूनेन पूर्वेण', transliteration: 'Ekanyunena Purvena', meaning: '"By one less than the previous one"', description: 'Complementary to Sutra I. Used for multiplication of numbers by a series of 9s. When multiplying by (10ⁿ−1), each digit of the multiplicand decreases by 1 and the complementary digits are appended.', example: '87 × 99:\nLeft: 87−1=86\nRight: 100−87=13\nResult: 8613', use: 'Multiplication by 9, 99, 999 etc.' },
    15: { sanskrit: 'गुणितसमुच्चयः', transliteration: 'Gunitasamuchyah', meaning: '"The product of the sum equals the sum of the product"', description: 'A verification sutra. After factoring a polynomial, substitute a value to verify: the product of the sums of factors should equal the sum of the original expression at that value.', example: 'x²+5x+6 = (x+2)(x+3)\nAt x=1: (1+5+6)=12; (1+2)(1+3)=3×4=12 ✓', use: 'Verification of factorization, checking answers.' },
    16: { sanskrit: 'गुणकसमुच्चयः', transliteration: 'Gunakasamuchyah', meaning: '"The factors of the sum equal the sum of the factors"', description: 'Related to Sutra XV; used for checking factorization correctness. The sum of all factors of an expression equals the factor of the sum — a powerful verification tool.', example: 'For (x+2)(x+3)(x+4):\nSum check: product at x=1 should equal sum of coefficient groupings.', use: 'Factorization checks, verification of polynomial identities.' }
};

function initSutraCards() {
    // Create modal if it doesn't exist
    let dialog = document.getElementById('sutra-dialog');
    if (!dialog) {
        dialog = document.createElement('div');
        dialog.id = 'sutra-dialog';
        dialog.className = 'hidden';
        dialog.innerHTML = `
            <div id="sutra-dialog-inner" class="parchment-card manuscript-border rounded p-6 md:p-8" style="max-width:560px;width:100%;max-height:90vh;overflow-y:auto;">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <div id="sd-roman" class="font-display text-4xl font-bold" style="color:var(--rust);opacity:0.6;"></div>
                        <p id="sd-sanskrit" class="text-2xl mt-1" style="color:var(--ink);font-family:serif;"></p>
                    </div>
                    <button id="sutra-dialog-close" type="button" style="font-size:1.5rem;background:none;border:none;color:var(--ink-faint);cursor:pointer;padding:0.25rem 0.5rem;line-height:1;" aria-label="Close">✕</button>
                </div>
                <h3 id="sd-name" class="font-display text-xl font-bold italic mb-1" style="color:var(--ink);"></h3>
                <p id="sd-meaning" class="font-body text-base italic mb-4" style="color:var(--rust);"></p>
                <p id="sd-desc" class="font-body text-base leading-relaxed mb-4" style="color:var(--ink-light);"></p>
                <div style="background:oklch(0.87 0.05 76 / 0.6);border-left:3px solid var(--rust);padding:0.75rem 1rem;border-radius:0 0.25rem 0.25rem 0;margin-bottom:1rem;">
                    <p class="font-display text-sm font-bold mb-1" style="color:var(--ink);">Example</p>
                    <pre id="sd-example" class="font-body text-sm leading-relaxed whitespace-pre-wrap" style="color:var(--ink-light);font-family:inherit;margin:0;"></pre>
                </div>
                <p class="font-display text-sm font-bold" style="color:var(--ink);">Primary Uses:</p>
                <p id="sd-use" class="font-body text-sm mt-1" style="color:var(--ink-faint);"></p>
            </div>`;
        document.body.appendChild(dialog);
    }

    const romanNumerals = ['', 'I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI'];

    const closeDialog = () => dialog.classList.add('hidden');

    document.getElementById('sutra-dialog-close').addEventListener('click', closeDialog);
    dialog.addEventListener('click', (e) => { if (e.target === dialog) closeDialog(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDialog(); });

    // Attach click to each sutra card
    for (let i = 1; i <= 16; i++) {
        const card = document.querySelector(`[data-ocid="sutras.item.${i}"]`);
        if (!card) continue;
        const data = sutraDetails[i];
        card.style.cursor = 'pointer';
        card.title = 'Click for details';
        card.addEventListener('click', () => {
            document.getElementById('sd-roman').textContent    = romanNumerals[i];
            document.getElementById('sd-sanskrit').textContent = data.sanskrit;
            document.getElementById('sd-name').textContent     = data.transliteration;
            document.getElementById('sd-meaning').textContent  = data.meaning;
            document.getElementById('sd-desc').textContent     = data.description;
            document.getElementById('sd-example').textContent  = data.example;
            document.getElementById('sd-use').textContent      = data.use;
            dialog.classList.remove('hidden');
        });
    }
}

// ==========================================
// 4. Interactive Practice Section
// ==========================================

// ---- Panel content builders ----
function buildSquaringPanel() {
    return `
    <div class="parchment-card rounded p-6 md:p-8">
        <p class="font-display text-sm uppercase tracking-widest mb-2" style="color:var(--rust);">Ekadhikena Purvena</p>
        <h3 class="font-display text-2xl font-bold mb-1" style="color:var(--ink);">Squaring Numbers Ending in 5</h3>
        <div class="my-6 text-center">
            <span id="sq-display" class="font-display text-6xl font-bold" style="color:var(--ink);">35²</span>
            <span class="font-display text-3xl ml-4" style="color:var(--rust);">= ?</span>
        </div>
        <div class="space-y-3 max-w-lg" id="sq-steps">
            <div class="step-box flex flex-col gap-2">
                <p id="sq-label-0" class="font-body text-base" style="color:var(--ink);">Step 1: What is the tens digit of 35?</p>
                <div class="flex gap-2 items-center">
                    <input id="sq-input-0" type="number" class="w-36 font-display text-lg" style="border-color:var(--sepia-border);background:oklch(0.93 0.03 82);color:var(--ink);">
                    <button id="sq-btn-0" type="button" class="font-display italic text-sm px-4 py-1 rounded" style="background:var(--ink);color:oklch(0.93 0.03 82);border:none;height:2.25rem;">Check</button>
                    <span id="sq-fb-0" class="feedback-msg"></span>
                </div>
            </div>
            <div class="step-box flex flex-col gap-2">
                <p id="sq-label-1" class="font-body text-base" style="color:var(--ink);">Step 2: Multiply tens digit by (tens digit + 1) — e.g. 3 × 4</p>
                <div class="flex gap-2 items-center">
                    <input id="sq-input-1" type="number" disabled class="w-36 font-display text-lg" style="border-color:var(--sepia-border);background:oklch(0.93 0.03 82);color:var(--ink);">
                    <button id="sq-btn-1" type="button" disabled class="font-display italic text-sm px-4 py-1 rounded" style="background:var(--ink);color:oklch(0.93 0.03 82);border:none;height:2.25rem;">Check</button>
                    <span id="sq-fb-1" class="feedback-msg"></span>
                </div>
            </div>
            <div class="step-box flex flex-col gap-2">
                <p id="sq-label-2" class="font-body text-base" style="color:var(--ink);">Step 3: Append 25 to get the final answer</p>
                <div class="flex gap-2 items-center">
                    <input id="sq-input-2" type="number" disabled class="w-36 font-display text-lg" style="border-color:var(--sepia-border);background:oklch(0.93 0.03 82);color:var(--ink);">
                    <button id="sq-btn-2" type="button" disabled class="font-display italic text-sm px-4 py-1 rounded" style="background:var(--ink);color:oklch(0.93 0.03 82);border:none;height:2.25rem;">Check</button>
                    <span id="sq-fb-2" class="feedback-msg"></span>
                </div>
            </div>
        </div>
        <button id="sq-new-btn" type="button" class="font-display italic text-lg px-8 py-3 rounded mt-6 transition-all duration-200 hover:shadow-manuscript-lg" style="background:var(--ink);color:oklch(0.93 0.03 82);border:1px solid var(--sepia-border);">Try Another Number ❧</button>
    </div>`;
}

function buildNearbasePanel() {
    return `
    <div class="parchment-card rounded p-6 md:p-8">
        <p class="font-display text-sm uppercase tracking-widest mb-2" style="color:var(--rust);">Nikhilam Navatashcaramam Dashatah</p>
        <h3 class="font-display text-2xl font-bold mb-1" style="color:var(--ink);">Near-Base Multiplication</h3>
        <p class="font-body text-lg italic mb-6" style="color:var(--ink-light);">Multiply two numbers both near 100 using their deficits.</p>
        <div class="my-6 text-center">
            <span id="nb-display" class="font-display text-5xl font-bold" style="color:var(--ink);">97 × 96</span>
            <span class="font-display text-3xl ml-4" style="color:var(--rust);">= ?</span>
        </div>
        <div class="space-y-3 max-w-lg">
            <div class="step-box flex flex-col gap-2">
                <p id="nb-label-0" class="font-body text-base" style="color:var(--ink);">Step 1: What are the deficits from 100? (100−97, 100−96)</p>
                <p class="font-body text-sm italic" style="color:var(--ink-faint);">Enter the product of deficits: 3 × 4 = ?</p>
                <div class="flex gap-2 items-center">
                    <input id="nb-input-0" type="number" class="w-36 font-display text-lg" style="border-color:var(--sepia-border);background:oklch(0.93 0.03 82);color:var(--ink);">
                    <button id="nb-btn-0" type="button" class="font-display italic text-sm px-4 py-1 rounded" style="background:var(--ink);color:oklch(0.93 0.03 82);border:none;height:2.25rem;">Check</button>
                    <span id="nb-fb-0" class="feedback-msg"></span>
                </div>
            </div>
            <div class="step-box flex flex-col gap-2">
                <p id="nb-label-1" class="font-body text-base" style="color:var(--ink);">Step 2: Subtract one deficit from the other number (97−4 or 96−3)</p>
                <div class="flex gap-2 items-center">
                    <input id="nb-input-1" type="number" disabled class="w-36 font-display text-lg" style="border-color:var(--sepia-border);background:oklch(0.93 0.03 82);color:var(--ink);">
                    <button id="nb-btn-1" type="button" disabled class="font-display italic text-sm px-4 py-1 rounded" style="background:var(--ink);color:oklch(0.93 0.03 82);border:none;height:2.25rem;">Check</button>
                    <span id="nb-fb-1" class="feedback-msg"></span>
                </div>
            </div>
            <div class="step-box flex flex-col gap-2">
                <p id="nb-label-2" class="font-body text-base" style="color:var(--ink);">Step 3: Combine — Left part × 100 + product of deficits = final answer</p>
                <div class="flex gap-2 items-center">
                    <input id="nb-input-2" type="number" disabled class="w-36 font-display text-lg" style="border-color:var(--sepia-border);background:oklch(0.93 0.03 82);color:var(--ink);">
                    <button id="nb-btn-2" type="button" disabled class="font-display italic text-sm px-4 py-1 rounded" style="background:var(--ink);color:oklch(0.93 0.03 82);border:none;height:2.25rem;">Check</button>
                    <span id="nb-fb-2" class="feedback-msg"></span>
                </div>
            </div>
        </div>
        <button id="nb-new-btn" type="button" class="font-display italic text-lg px-8 py-3 rounded mt-6 transition-all duration-200 hover:shadow-manuscript-lg" style="background:var(--ink);color:oklch(0.93 0.03 82);border:1px solid var(--sepia-border);">Try Another Number ❧</button>
    </div>`;
}

function buildComplementPanel() {
    return `
    <div class="parchment-card rounded p-6 md:p-8">
        <p class="font-display text-sm uppercase tracking-widest mb-2" style="color:var(--rust);">Nikhilam — Complement Subtraction</p>
        <h3 class="font-display text-2xl font-bold mb-1" style="color:var(--ink);">Subtract from Powers of 10</h3>
        <p class="font-body text-lg italic mb-6" style="color:var(--ink-light);">"All from 9 and the last from 10" — find the complement of a number.</p>
        <div class="my-6 text-center">
            <span id="cp-display" class="font-display text-5xl font-bold" style="color:var(--ink);">1000 − 374</span>
            <span class="font-display text-3xl ml-4" style="color:var(--rust);">= ?</span>
        </div>
        <div class="space-y-3 max-w-lg">
            <div class="step-box flex flex-col gap-2">
                <p id="cp-label-0" class="font-body text-base" style="color:var(--ink);">Step 1: Subtract all but the last digit from 9 (9−3, 9−7)</p>
                <p id="cp-hint-0" class="font-body text-sm italic" style="color:var(--ink-faint);">Enter result: 9−3 and 9−7 combined as a 2-digit number (e.g. 62 for 6 and 2)</p>
                <div class="flex gap-2 items-center">
                    <input id="cp-input-0" type="number" class="w-36 font-display text-lg" style="border-color:var(--sepia-border);background:oklch(0.93 0.03 82);color:var(--ink);">
                    <button id="cp-btn-0" type="button" class="font-display italic text-sm px-4 py-1 rounded" style="background:var(--ink);color:oklch(0.93 0.03 82);border:none;height:2.25rem;">Check</button>
                    <span id="cp-fb-0" class="feedback-msg"></span>
                </div>
            </div>
            <div class="step-box flex flex-col gap-2">
                <p id="cp-label-1" class="font-body text-base" style="color:var(--ink);">Step 2: Subtract the last digit from 10 (10−4)</p>
                <div class="flex gap-2 items-center">
                    <input id="cp-input-1" type="number" disabled class="w-36 font-display text-lg" style="border-color:var(--sepia-border);background:oklch(0.93 0.03 82);color:var(--ink);">
                    <button id="cp-btn-1" type="button" disabled class="font-display italic text-sm px-4 py-1 rounded" style="background:var(--ink);color:oklch(0.93 0.03 82);border:none;height:2.25rem;">Check</button>
                    <span id="cp-fb-1" class="feedback-msg"></span>
                </div>
            </div>
            <div class="step-box flex flex-col gap-2">
                <p id="cp-label-2" class="font-body text-base" style="color:var(--ink);">Step 3: What is the final answer? (combine the digits)</p>
                <div class="flex gap-2 items-center">
                    <input id="cp-input-2" type="number" disabled class="w-36 font-display text-lg" style="border-color:var(--sepia-border);background:oklch(0.93 0.03 82);color:var(--ink);">
                    <button id="cp-btn-2" type="button" disabled class="font-display italic text-sm px-4 py-1 rounded" style="background:var(--ink);color:oklch(0.93 0.03 82);border:none;height:2.25rem;">Check</button>
                    <span id="cp-fb-2" class="feedback-msg"></span>
                </div>
            </div>
        </div>
        <button id="cp-new-btn" type="button" class="font-display italic text-lg px-8 py-3 rounded mt-6 transition-all duration-200 hover:shadow-manuscript-lg" style="background:var(--ink);color:oklch(0.93 0.03 82);border:1px solid var(--sepia-border);">Try Another Number ❧</button>
    </div>`;
}

function buildCrosswisePanel() {
    return `
    <div class="parchment-card rounded p-6 md:p-8">
        <p class="font-display text-sm uppercase tracking-widest mb-2" style="color:var(--rust);">Urdhva-Tiryagbhyam</p>
        <h3 class="font-display text-2xl font-bold mb-1" style="color:var(--ink);">Crosswise Multiplication (2-digit × 2-digit)</h3>
        <p class="font-body text-lg italic mb-4" style="color:var(--ink-light);">Multiply vertically and crosswise, digit by digit.</p>
        <div class="my-6 text-center">
            <span id="cw-display" class="font-display text-5xl font-bold" style="color:var(--ink);">23 × 45</span>
            <span class="font-display text-3xl ml-4" style="color:var(--rust);">= ?</span>
        </div>
        <div class="space-y-3 max-w-lg">
            <div class="step-box flex flex-col gap-2">
                <p id="cw-label-0" class="font-body text-base" style="color:var(--ink);">Step 1 — Units: Multiply rightmost digits (3 × 5). Write units, note carry.</p>
                <p id="cw-hint-0" class="font-body text-sm italic" style="color:var(--ink-faint);">What is 3 × 5?</p>
                <div class="flex gap-2 items-center">
                    <input id="cw-input-0" type="number" class="w-36 font-display text-lg" style="border-color:var(--sepia-border);background:oklch(0.93 0.03 82);color:var(--ink);">
                    <button id="cw-btn-0" type="button" class="font-display italic text-sm px-4 py-1 rounded" style="background:var(--ink);color:oklch(0.93 0.03 82);border:none;height:2.25rem;">Check</button>
                    <span id="cw-fb-0" class="feedback-msg"></span>
                </div>
            </div>
            <div class="step-box flex flex-col gap-2">
                <p id="cw-label-1" class="font-body text-base" style="color:var(--ink);">Step 2 — Tens: Cross multiply (2×5 + 3×4) then add carry from step 1.</p>
                <p id="cw-hint-1" class="font-body text-sm italic" style="color:var(--ink-faint);">What is 2×5 + 3×4 + carry?</p>
                <div class="flex gap-2 items-center">
                    <input id="cw-input-1" type="number" disabled class="w-36 font-display text-lg" style="border-color:var(--sepia-border);background:oklch(0.93 0.03 82);color:var(--ink);">
                    <button id="cw-btn-1" type="button" disabled class="font-display italic text-sm px-4 py-1 rounded" style="background:var(--ink);color:oklch(0.93 0.03 82);border:none;height:2.25rem;">Check</button>
                    <span id="cw-fb-1" class="feedback-msg"></span>
                </div>
            </div>
            <div class="step-box flex flex-col gap-2">
                <p id="cw-label-2" class="font-body text-base" style="color:var(--ink);">Step 3 — Hundreds: Multiply leftmost digits (2×4) + carry from step 2. What is the final answer?</p>
                <div class="flex gap-2 items-center">
                    <input id="cw-input-2" type="number" disabled class="w-36 font-display text-lg" style="border-color:var(--sepia-border);background:oklch(0.93 0.03 82);color:var(--ink);">
                    <button id="cw-btn-2" type="button" disabled class="font-display italic text-sm px-4 py-1 rounded" style="background:var(--ink);color:oklch(0.93 0.03 82);border:none;height:2.25rem;">Check</button>
                    <span id="cw-fb-2" class="feedback-msg"></span>
                </div>
            </div>
        </div>
        <button id="cw-new-btn" type="button" class="font-display italic text-lg px-8 py-3 rounded mt-6 transition-all duration-200 hover:shadow-manuscript-lg" style="background:var(--ink);color:oklch(0.93 0.03 82);border:1px solid var(--sepia-border);">Try Another Number ❧</button>
    </div>`;
}

function initPracticeSection() {
    // Populate all empty panels (including squaring)
    const sqPanel  = document.getElementById('practice-tab-content-squaring');
    const nbPanel  = document.getElementById('practice-tab-content-nearbase');
    const cpPanel  = document.getElementById('practice-tab-content-complement');
    const cwPanel  = document.getElementById('practice-tab-content-crosswise');

    if (sqPanel && sqPanel.innerHTML.trim() === '') sqPanel.innerHTML  = buildSquaringPanel();
    if (nbPanel && nbPanel.innerHTML.trim() === '') nbPanel.innerHTML  = buildNearbasePanel();
    if (cpPanel && cpPanel.innerHTML.trim() === '') cpPanel.innerHTML  = buildComplementPanel();
    if (cwPanel && cwPanel.innerHTML.trim() === '') cwPanel.innerHTML  = buildCrosswisePanel();

    // Squaring practice
    initSquaringPractice();
    initNearbasePractice();
    initComplementPractice();
    initCrosswisePractice();
}

// ---- Generic step-checker helper ----
function setupSteps(prefix, steps) {
    // steps = [{label, hint, answer}]
    // wires up each step's input+button+feedback
    steps.forEach((step, i) => {
        const input = document.getElementById(`${prefix}-input-${i}`);
        const btn   = document.getElementById(`${prefix}-btn-${i}`);
        const fb    = document.getElementById(`${prefix}-fb-${i}`);
        if (!input || !btn) return;

        const check = () => {
            const val = parseInt(input.value);
            if (isNaN(val)) return;
            const correct = (val === step.answer);
            fb.className = `feedback-msg ${correct ? 'correct' : 'wrong'}`;
            fb.textContent = correct ? '✓ Correct!' : '✗ Try again';

            if (correct) {
                input.classList.add('input-correct');
                input.disabled = true;
                btn.disabled   = true;
                // Unlock next step
                const nextInput = document.getElementById(`${prefix}-input-${i + 1}`);
                const nextBtn   = document.getElementById(`${prefix}-btn-${i + 1}`);
                if (nextInput) { nextInput.disabled = false; nextInput.focus(); }
                if (nextBtn)   nextBtn.disabled = false;
            } else {
                input.classList.add('input-wrong');
                setTimeout(() => {
                    input.classList.remove('input-wrong');
                    input.value = '';
                }, 800);
            }
        };

        btn.addEventListener('click', check);
        input.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
    });
}

function resetSteps(prefix, count) {
    for (let i = 0; i < count; i++) {
        const input = document.getElementById(`${prefix}-input-${i}`);
        const btn   = document.getElementById(`${prefix}-btn-${i}`);
        const fb    = document.getElementById(`${prefix}-fb-${i}`);
        if (input) { input.value = ''; input.disabled = i !== 0; input.classList.remove('input-correct', 'input-wrong'); }
        if (btn)   btn.disabled = i !== 0;
        if (fb)    { fb.textContent = ''; fb.className = 'feedback-msg'; }
    }
}

// ---- Squaring ----
function initSquaringPractice() {
    let n = 35;
    const run = (withFocus = false) => {
        n = (Math.floor(Math.random() * 9) + 1) * 10 + 5;
        const t = Math.floor(n / 10);
        const display = document.getElementById('sq-display');
        if (display) display.textContent = `${n}²`;

        const l0 = document.getElementById('sq-label-0');
        const l1 = document.getElementById('sq-label-1');
        const l2 = document.getElementById('sq-label-2');
        if (l0) l0.textContent = `Step 1: What is the tens digit of ${n}?`;
        if (l1) l1.textContent = `Step 2: Multiply tens digit by (tens digit + 1) — ${t} × ${t + 1} = ?`;
        if (l2) l2.textContent = `Step 3: Append "25" to ${t * (t + 1)} to get the final answer`;

        resetSteps('sq', 3);
        setupSteps('sq', [
            { answer: t },
            { answer: t * (t + 1) },
            { answer: parseInt(`${t * (t + 1)}25`) }
        ]);
        // Re-enable first step
        const i0 = document.getElementById('sq-input-0');
        const b0 = document.getElementById('sq-btn-0');
        if (i0) { i0.disabled = false; if (withFocus) i0.focus(); }
        if (b0) b0.disabled = false;
    };
    document.getElementById('sq-new-btn')?.addEventListener('click', () => run(true));
    run();
}

// ---- Near-Base Multiplication ----
function initNearbasePractice() {
    let a = 97, b = 96;
    const run = (withFocus = false) => {
        a = Math.floor(Math.random() * 8) + 91; // 91–98
        do { b = Math.floor(Math.random() * 8) + 91; } while (b === a);
        const da = 100 - a, db = 100 - b;

        const display = document.getElementById('nb-display');
        if (display) display.textContent = `${a} × ${b}`;

        const l0 = document.getElementById('nb-label-0');
        const l1 = document.getElementById('nb-label-1');
        const l2 = document.getElementById('nb-label-2');
        if (l0) l0.textContent = `Step 1: Deficits from 100 are ${da} and ${db}. What is their product?`;
        if (l1) l1.textContent = `Step 2: Subtract one deficit from the other number: ${a}−${db} (or ${b}−${da})`;
        if (l2) l2.textContent = `Step 3: Combine to get the final answer (left part is ${a - db}, right part is ${String(da * db).padStart(2,'0')})`;

        resetSteps('nb', 3);
        setupSteps('nb', [
            { answer: da * db },
            { answer: a - db },
            { answer: a * b }
        ]);
        const i0 = document.getElementById('nb-input-0');
        const b0 = document.getElementById('nb-btn-0');
        if (i0) { i0.disabled = false; if (withFocus) i0.focus(); }
        if (b0) b0.disabled = false;
    };
    document.getElementById('nb-new-btn')?.addEventListener('click', () => run(true));
    run();
}

// ---- Complement Subtraction ----
function initComplementPractice() {
    let base = 1000, num = 374;
    const run = (withFocus = false) => {
        const bases = [100, 1000, 10000];
        base = bases[Math.floor(Math.random() * bases.length)];
        const digits = Math.log10(base); // 2, 3, or 4
        num = Math.floor(Math.random() * (base * 0.8)) + Math.floor(base * 0.1);
        // Ensure num has the right digit count
        while (String(num).length < digits) num += Math.floor(base * 0.1);

        const display = document.getElementById('cp-display');
        if (display) display.textContent = `${base.toLocaleString()} − ${num}`;

        const numStr = String(num).padStart(digits, '0');
        // All-from-9 except last from 10
        let complementStr = '';
        for (let i = 0; i < numStr.length - 1; i++) {
            complementStr += (9 - parseInt(numStr[i]));
        }
        const lastComplement = 10 - parseInt(numStr[numStr.length - 1]);
        const fullComplement = parseInt(complementStr + lastComplement);

        // Step answers
        const step1 = parseInt(complementStr); // leading digits
        const step2 = lastComplement;           // last digit
        const step3 = base - num;               // final answer

        const l0 = document.getElementById('cp-label-0');
        const l1 = document.getElementById('cp-label-1');
        const l2 = document.getElementById('cp-label-2');
        const h0 = document.getElementById('cp-hint-0');

        if (l0) l0.textContent = `Step 1: Subtract all but the last digit of ${num} from 9`;
        if (h0) h0.textContent = `Enter the combined digits (e.g., for ${numStr.slice(0,-1)}, subtract each from 9)`;
        if (l1) l1.textContent = `Step 2: Subtract the last digit of ${num} from 10 (10 − ${numStr.slice(-1)})`;
        if (l2) l2.textContent = `Step 3: Combine all result digits — what is ${base} − ${num}?`;

        resetSteps('cp', 3);
        setupSteps('cp', [
            { answer: step1 },
            { answer: step2 },
            { answer: step3 }
        ]);
        const i0 = document.getElementById('cp-input-0');
        const b0 = document.getElementById('cp-btn-0');
        if (i0) { i0.disabled = false; if (withFocus) i0.focus(); }
        if (b0) b0.disabled = false;
    };
    document.getElementById('cp-new-btn')?.addEventListener('click', () => run(true));
    run();
}

// ---- Crosswise Multiplication ----
function initCrosswisePractice() {
    let a = 23, b = 45;
    const run = (withFocus = false) => {
        a = Math.floor(Math.random() * 81) + 12; // 12–92
        do { b = Math.floor(Math.random() * 81) + 12; } while (b === a);

        const a1 = Math.floor(a / 10), a0 = a % 10;
        const b1 = Math.floor(b / 10), b0 = b % 10;

        const display = document.getElementById('cw-display');
        if (display) display.textContent = `${a} × ${b}`;

        const step1product = a0 * b0;
        const carry1 = Math.floor(step1product / 10);
        const cross = a1 * b0 + a0 * b1 + carry1;
        const carry2 = Math.floor(cross / 10);
        const finalAnswer = a * b;

        const l0 = document.getElementById('cw-label-0');
        const l1 = document.getElementById('cw-label-1');
        const l2 = document.getElementById('cw-label-2');
        const h0 = document.getElementById('cw-hint-0');
        const h1 = document.getElementById('cw-hint-1');

        if (l0) l0.textContent = `Step 1 — Units: Multiply rightmost digits (${a0} × ${b0})`;
        if (h0) h0.textContent = `What is ${a0} × ${b0}?`;
        if (l1) l1.textContent = `Step 2 — Tens: Cross multiply (${a1}×${b0} + ${a0}×${b1}) + carry ${carry1}`;
        if (h1) h1.textContent = `What is ${a1}×${b0} + ${a0}×${b1} + ${carry1}?`;
        if (l2) l2.textContent = `Step 3 — Final answer: ${a1}×${b1} + carry ${carry2}, then combine all. What is ${a} × ${b}?`;

        resetSteps('cw', 3);
        setupSteps('cw', [
            { answer: step1product },
            { answer: cross },
            { answer: finalAnswer }
        ]);
        const i0 = document.getElementById('cw-input-0');
        const b0El = document.getElementById('cw-btn-0');
        if (i0) { i0.disabled = false; if (withFocus) i0.focus(); }
        if (b0El) b0El.disabled = false;
    };
    document.getElementById('cw-new-btn')?.addEventListener('click', () => run(true));
    run();
}

// ==========================================
// 5. Interactive Quiz System
// ==========================================
const quizQuestionsPool = [
    { q: "In which Veda is Vedic Mathematics said to be rooted?", opts: ["Rig Veda", "Sama Veda", "Yajur Veda", "Atharva Veda"], ans: 3 },
    { q: "Who rediscovered the 16 Sutras of Vedic Mathematics?", opts: ["Aryabhata", "Swami Bharati Krishna Tirthaji", "Brahmagupta", "Bhaskara II"], ans: 1 },
    { q: "What does the sutra 'Ekadhikena Purvena' mean?", opts: ["All from 9 and last from 10", "By one more than the previous one", "Vertically and crosswise", "Transpose and apply"], ans: 1 },
    { q: "Which sutra is known as the general formula for multiplication?", opts: ["Nikhilam Navatashcaramam Dashatah", "Urdhva-Tiryagbhyam", "Paravartya Yojayet", "Anurupyena"], ans: 1 },
    { q: "What is the primary application of 'Nikhilam Navatashcaramam Dashatah'?", opts: ["Squaring numbers ending in 5", "Multiplication by 11", "Base method subtraction/multiplication", "Calculus integration"], ans: 2 },
    { q: "How many main Sutras are there in Vedic Mathematics?", opts: ["12", "14", "16", "18"], ans: 2 },
    { q: "How many Sub-Sutras are there?", opts: ["10", "13", "16", "20"], ans: 1 },
    { q: "In what year was Swami Bharati Krishna Tirthaji's book published?", opts: ["1918", "1950", "1965", "1984"], ans: 2 },
    { q: "Which modern field heavily utilizes the Urdhva-Tiryagbhyam multiplier principle?", opts: ["VLSI chip design", "Quantum string theory", "Organic chemistry", "Structural engineering"], ans: 0 },
    { q: "Which ancient mathematician is credited with early work on the concept of zero?", opts: ["Madhava", "Brahmagupta", "Bhaskara II", "Aryabhata"], ans: 3 },
    { q: "What does 'Shunyam Saamyasamuccaye' mean?", opts: ["Vertically and crosswise", "When the sum is the same, that sum is zero", "Proportionately", "Transpose and apply"], ans: 1 },
    { q: "What is the result of 35² using Vedic Math?", opts: ["1025", "1125", "1225", "1325"], ans: 2 },
    { q: "Which mathematician formulated early rules for zero and negative numbers?", opts: ["Aryabhata", "Pingala", "Brahmagupta", "Tirthaji"], ans: 2 },
    { q: "What does 'Anurupyena' translate to?", opts: ["Proportionately", "By completion", "Part and whole", "Specific differences"], ans: 0 },
    { q: "The ancient text dealing with geometry for altar construction is called?", opts: ["Atharva Veda", "Chandaḥśāstra", "Sulba Sutras", "Puranas"], ans: 2 },
    { q: "Which sutra implies 'By addition and by subtraction'?", opts: ["Yavadunam", "Vyashtisamanstih", "Sankalana-vyavakalanabhyam", "Chalana-Kalanabhyam"], ans: 2 },
    { q: "Madhava of Sangamagrama is best known for?", opts: ["Reconstructing 16 Sutras", "Infinite power series for π", "Inventing decimal place values", "Completing the square"], ans: 1 },
    { q: "Which sutra relates to 'Differences and Similarities'?", opts: ["Chalana-Kalanabhyam", "Ekanyunena Purvena", "Paravartya Yojayet", "Gunitasamuchyah"], ans: 0 },
    { q: "What does 'Ekanyunena Purvena' mean?", opts: ["By one more than the previous", "By one less than the previous", "Proportionately", "Part and whole"], ans: 1 },
    { q: "Pingala's Chandaḥśāstra (~500 BCE) introduces the foundation for?", opts: ["Binary sequences", "Calculus", "Geometry", "Astronomy"], ans: 0 },
    { q: "Vedic Math claims to reduce the number of steps compared to?", opts: ["Abacus", "Mental math", "Conventional Math", "Trigonometry"], ans: 2 },
    { q: "In Vedic Math, 'Yavadunam' translates to?", opts: ["Whatever the extent of its deficiency", "Remainders by the last digit", "Proportionately", "Transpose and apply"], ans: 0 }
];

function initQuiz() {
    const quizSection = document.getElementById('quiz');
    if (!quizSection) return;

    let currentQuestionIndex = 0;
    let score = 0;
    let activeQuestions = [];

    const qCounterDisplay = quizSection.querySelector('.justify-between span:first-child');
    const scoreDisplay    = quizSection.querySelector('.justify-between span:last-child');
    const cardContainer   = quizSection.querySelector('[data-ocid="quiz.card"]');

    // Replace old progress bar with a simpler, working one
    const oldProgress = quizSection.querySelector('[data-slot="progress"]');
    if (oldProgress) {
        const track = document.createElement('div');
        track.className = 'progress-track mb-6';
        track.id = 'quiz-progress-track';
        track.innerHTML = '<div class="progress-fill" id="quiz-progress-fill"></div>';
        oldProgress.replaceWith(track);
    }

    const shuffleArray = arr => [...arr].sort(() => 0.5 - Math.random());

    const setProgress = (pct) => {
        const fill = document.getElementById('quiz-progress-fill');
        if (fill) fill.style.width = `${pct}%`;
    };

    const startQuiz = () => {
        currentQuestionIndex = 0;
        score = 0;
        activeQuestions = shuffleArray(quizQuestionsPool).slice(0, 10);
        renderQuestion();
    };

    const renderQuestion = () => {
        if (currentQuestionIndex >= activeQuestions.length) {
            showResults();
            return;
        }

        const q = activeQuestions[currentQuestionIndex];
        const optionLabels = ['A', 'B', 'C', 'D'];

        if (qCounterDisplay) qCounterDisplay.textContent = `Question ${currentQuestionIndex + 1} of 10`;
        if (scoreDisplay)    scoreDisplay.textContent    = `Score: ${score}`;
        setProgress((currentQuestionIndex / 10) * 100);

        cardContainer.innerHTML = `
            <p class="font-body text-sm italic mb-4" style="color:var(--rust);">Question ${currentQuestionIndex + 1}</p>
            <h3 class="font-display text-xl md:text-2xl font-bold mb-8 leading-snug" style="color:var(--ink);">${q.q}</h3>
            <div class="space-y-3 mb-6" id="quiz-options"></div>`;

        const optionsContainer = cardContainer.querySelector('#quiz-options');
        q.opts.forEach((opt, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'w-full text-left rounded px-4 py-3 font-body text-base transition-all duration-200 hover:opacity-80';
            btn.style.cssText = `border:1px solid var(--sepia-border);background:oklch(0.91 0.04 80 / 0.5);color:var(--ink);cursor:pointer;`;
            btn.innerHTML = `<span class="font-display italic mr-2" style="color:var(--rust);">${optionLabels[idx]}.</span>${opt}`;
            btn.addEventListener('click', () => handleAnswer(idx, q.ans));
            optionsContainer.appendChild(btn);
        });
    };

    const handleAnswer = (selectedIdx, correctIdx) => {
        const buttons = cardContainer.querySelectorAll('button');
        buttons.forEach(btn => { btn.disabled = true; btn.style.cursor = 'default'; });

        const selected = buttons[selectedIdx];
        const correct  = buttons[correctIdx];

        if (selectedIdx === correctIdx) {
            score++;
            selected.classList.add('quiz-option-correct');
        } else {
            selected.classList.add('quiz-option-wrong');
            correct.classList.add('quiz-option-correct');
        }

        if (scoreDisplay) scoreDisplay.textContent = `Score: ${score}`;
        setProgress(((currentQuestionIndex + 1) / 10) * 100);

        setTimeout(() => {
            currentQuestionIndex++;
            renderQuestion();
        }, 1300);
    };

    const showResults = () => {
        if (qCounterDisplay) qCounterDisplay.textContent = 'Quiz Complete';
        setProgress(100);

        let message, emoji;
        if (score >= 8) { message = "Excellent! You possess deep knowledge of Vedic Mathematics."; emoji = "🏆"; }
        else if (score >= 5) { message = "Good work! You have a solid grasp of the core concepts."; emoji = "📖"; }
        else { message = "Keep studying the chapters above to master the ancient sutras."; emoji = "🧘"; }

        cardContainer.innerHTML = `
            <div class="text-center py-6 px-4 fade-in">
                <p class="font-display text-sm uppercase tracking-widest mb-2" style="color:var(--rust);">Knowledge Checked</p>
                <h3 class="font-display text-3xl md:text-4xl font-bold mb-4" style="color:var(--ink);">Assessment Complete! ${emoji}</h3>
                <div class="my-8">
                    <span class="font-display text-7xl font-bold" style="color:var(--rust);">${score}</span>
                    <span class="font-display text-3xl italic" style="color:var(--ink-light);"> / 10</span>
                </div>
                <p class="font-body text-lg mb-8" style="color:var(--ink-light);">${message}</p>
                <button type="button" id="restart-quiz" class="font-display italic text-lg px-8 py-3 rounded transition-all duration-200 hover:shadow-manuscript-lg" style="background:var(--ink);color:oklch(0.93 0.03 82);border:1px solid var(--sepia-border);cursor:pointer;">
                    Retake Quiz ↺
                </button>
            </div>`;

        document.getElementById('restart-quiz')?.addEventListener('click', startQuiz);
    };

    startQuiz();
}
