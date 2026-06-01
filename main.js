// update year automatically
document.getElementById('current-year').textContent = new Date().getFullYear();

const mobileBtn = document.getElementById('mobile-btn');
const mobileMenu = document.getElementById('mobile-menu');

mobileBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
    const icon = mobileBtn.querySelector('i');
    if (mobileMenu.classList.contains('hidden')) {
        icon.className = 'fa-solid fa-bars-staggered';
    } else {
        icon.className = 'fa-solid fa-xmark';
    }
});

// observer elements on scroll
const observerOptions = { root: null, threshold: 0.1, rootMargin: "0px 0px -50px 0px" };
const observer = new IntersectionObserver(function(entries, observer) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            
            const counters = entry.target.querySelectorAll('.counter');
            if(counters.length > 0) {
                counters.forEach(counter => {
                    const target = +counter.getAttribute('data-target');
                    const duration = 2000;
                    const increment = target / (duration / 16);
                    let current = 0;
                    
                    const updateCounter = () => {
                        current += increment;
                        if (current < target) {
                            counter.innerText = Math.ceil(current);
                            requestAnimationFrame(updateCounter);
                        } else {
                            counter.innerText = target;
                        }
                    };
                    updateCounter();
                    counter.classList.remove('counter'); 
                });
            }
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// فلترة الكتالوج
const filterBtns = document.querySelectorAll('.filter-btn');
const productItems = document.querySelectorAll('.product-item');

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // console.log('Filter clicked:', btn.getAttribute('data-filter'));
        
        filterBtns.forEach(b => {
            b.classList.remove('active', 'bg-brand-600', 'text-white', 'border-brand-600');
            b.classList.add('text-gray-600', 'border-gray-300');
        });
        btn.classList.add('active', 'bg-brand-600', 'text-white', 'border-brand-600');
        btn.classList.remove('text-gray-600', 'border-gray-300');

        const filterValue = btn.getAttribute('data-filter');

        productItems.forEach(item => {
            if (filterValue === 'all' || item.getAttribute('data-category').includes(filterValue)) {
                item.classList.remove('hidden-item');
                setTimeout(() => { item.style.display = 'block'; }, 50);
            } else {
                item.classList.add('hidden-item');
                setTimeout(() => { item.style.display = 'none'; }, 400); 
            }
        });
    });
});

// Wizard Functions
const wizardModal = document.getElementById('wizardModal');
let currentStep = 1;

function openWizard(productName = '') {
    // console.log("opening wizard for product:", productName);
    wizardModal.classList.remove('invisible', 'opacity-0');
    document.body.style.overflow = 'hidden';
    
    const selectEl = document.getElementById('product_id_db');
    if(productName) {
        for(let i=0; i<selectEl.options.length; i++) {
            if(selectEl.options[i].text.includes(productName) || selectEl.options[i].value === productName) {
                selectEl.selectedIndex = i;
                break;
            }
        }
    }
    
    goToStep(1);
}

function closeWizard() {
    wizardModal.classList.add('opacity-0');
    setTimeout(() => { wizardModal.classList.add('invisible'); }, 300);
    document.body.style.overflow = 'auto';
}

function updateIndicators(step) {
    const progressBar = document.getElementById('progress-bar');
    if(step === 1) progressBar.style.width = '0%';
    if(step === 2) progressBar.style.width = '50%';
    if(step === 3) progressBar.style.width = '100%';

    for(let i=1; i<=3; i++) {
        const ind = document.getElementById(`indicator-${i}`);
        ind.className = 'step-indicator w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm z-10 border-4 border-white shadow-sm ';
        
        if(i < step) {
            ind.classList.add('step-completed');
            ind.innerHTML = '<i class="fa-solid fa-check"></i>';
        } else if(i === step) {
            ind.classList.add('step-active');
            ind.innerHTML = i;
        } else {
            ind.classList.add('step-inactive');
            ind.innerHTML = i;
        }
    }
}

function goToStep(step) {
    console.log("Current step:", step);
    document.querySelectorAll('.wizard-panel').forEach(p => p.classList.remove('active'));
    document.getElementById(`step-${step}`).classList.add('active');
    
    updateIndicators(step);
    currentStep = step;

    // prepopulate summary data
    if(step === 3) {
        const selProd = document.getElementById('product_id_db');
        document.getElementById('summary-product').innerText = selProd.options[selProd.selectedIndex].text;
        document.getElementById('summary-qty').innerText = document.getElementById('qty_amount_db').value;
        document.getElementById('summary-company').innerText = document.getElementById('companyName_db_input').value;
        document.getElementById('summary-phone').innerText = document.getElementById('customer_phone_record').value;
    }
}

function nextStep(current) {
    const panel = document.getElementById(`step-${current}`);
    const inputs = panel.querySelectorAll('input[required], select[required]');
    let valid = true;
    
    inputs.forEach(input => {
        if(!input.value) {
            valid = false;
            input.classList.add('border-red-500', 'ring-1', 'ring-red-500');
        } else {
            input.classList.remove('border-red-500', 'ring-1', 'ring-red-500');
        }
    });

    if(valid) goToStep(current + 1);
}

function prevStep(current) {
    goToStep(current - 1);
}

function submitWizard(e) {
    e.preventDefault();
    console.log("Form submitted!");
    
    // TODO: Send form payload to the API endpoint mapping to the Orders table.
    
    closeWizard();
    
    const toast = document.getElementById('success-toast');
    toast.classList.remove('opacity-0', 'translate-y-10', 'pointer-events-none');
    
    e.target.reset();
    
    setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-10', 'pointer-events-none');
    }, 5000);
}