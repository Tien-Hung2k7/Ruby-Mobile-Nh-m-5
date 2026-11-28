
function changeImage(element, src) {
    document.getElementById('mainImg').src = src;
    document.querySelectorAll('.thumbnail-list img').forEach(img => img.classList.remove('active'));
    element.classList.add('active');
}

function selectColor(element) {
    document.querySelectorAll('.variant-options.colors .btn-color').forEach(btn => btn.classList.remove('active'));
    element.classList.add('active');

    let colorName = element.innerText.split('\n')[0].trim();
    document.querySelector('.variant-label strong').innerText = colorName;
}

function selectVariant(element) {
    if (element.disabled) return;
    document.querySelectorAll('.variant-options.ram .btn-variant').forEach(btn => btn.classList.remove('active'));
    element.classList.add('active');
}

function selectStorage(element) {
    document.querySelectorAll('.variant-options.storage .btn-variant').forEach(btn => btn.classList.remove('active'));
    element.classList.add('active');

    let newPrice = parseInt(element.getAttribute('data-price'));
    document.getElementById('newPrice').setAttribute('data-base-price', newPrice);
    
    calculateTotal(); 
}

function calculateTotal() {
    
    let basePrice = parseInt(document.getElementById('newPrice').getAttribute('data-base-price') || 29990000);
    let accessoriesTotal = 0;

    let checkboxes = document.querySelectorAll('.accessory-checkbox');
    checkboxes.forEach(box => {
        if (box.checked) {
            accessoriesTotal += parseInt(box.getAttribute('data-price'));
        }
    });

    let finalPrice = basePrice + accessoriesTotal;
    document.getElementById('newPrice').innerText = finalPrice.toLocaleString('vi-VN') + 'đ';

    let oldPriceFake = finalPrice + 5000000;
    document.getElementById('oldPrice').innerText = oldPriceFake.toLocaleString('vi-VN') + 'đ';

    document.getElementById('totalAccPrice').innerText = accessoriesTotal.toLocaleString('vi-VN') + 'đ';
}

document.addEventListener("DOMContentLoaded", function() {
    
    let defaultPrice = document.querySelector('.variant-options.storage .btn-variant.active').getAttribute('data-price');
    document.getElementById('newPrice').setAttribute('data-base-price', defaultPrice);

    calculateTotal();
});