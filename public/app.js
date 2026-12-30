const form = document.querySelector('#item-form');
const nameInput = document.querySelector('#name');
const quantityInput = document.querySelector('#quantity');
const submitButton = document.querySelector('#submit-button');
const message = document.querySelector('#form-message');

function showMessage(text, kind) {
  message.textContent = text;
  message.dataset.kind = kind;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  message.textContent = '';
  delete message.dataset.kind;

  const name = nameInput.value.trim();
  const quantityText = quantityInput.value.trim();
  const quantity = Number(quantityText);

  if (!name) {
    showMessage('Enter an item name.', 'error');
    nameInput.focus();
    return;
  }

  if (!quantityText || !Number.isInteger(quantity) || quantity <= 0) {
    showMessage('Quantity must be a positive whole number.', 'error');
    quantityInput.focus();
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = 'Creating…';

  try {
    const response = await fetch('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, quantity }),
    });
    const result = await response.json();

    if (!response.ok) {
      const details = result.error?.details?.map((detail) => detail.message).join(' ');
      showMessage(details || result.error?.message || 'Could not create the item.', 'error');
      return;
    }

    showMessage(`${result.item.name} was created with quantity ${result.item.quantity}.`, 'success');
    form.reset();
    nameInput.focus();
  } catch {
    showMessage('Could not reach the server. Check your connection and try again.', 'error');
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = 'Create item';
  }
});
