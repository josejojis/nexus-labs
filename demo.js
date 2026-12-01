(() => {
  const byId = id => document.getElementById(id);
  const setStatus = (element, message, state) => {
    if (!element) return;
    element.textContent = message;
    if (state) element.dataset.state = state;
    else delete element.dataset.state;
  };
  const formatKes = value => `KES ${new Intl.NumberFormat("en-KE", { maximumFractionDigits: 0 }).format(value)}`;
  const formatUsd = value => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

  if (document.body.dataset.demo === "whatsapp-payments") {
    const form = byId("waOrderForm");
    const product = byId("waProduct");
    const quantity = byId("waQuantity");
    const total = byId("waTotal");
    const status = byId("waStatus");
    const chat = byId("waOrderMessage");
    const reply = byId("waReply");
    const handoff = byId("waHandoff");
    const receipt = byId("waReceipt");
    const updateTotal = () => {
      const count = Math.max(1, Math.min(10, Number(quantity.value) || 1));
      quantity.value = String(count);
      total.value = formatKes(Number(product.value) * count);
    };

    product.addEventListener("change", updateTotal);
    quantity.addEventListener("input", updateTotal);
    form.addEventListener("submit", event => {
      event.preventDefault();
      updateTotal();
      chat.textContent = `I'd like ${quantity.value} × ${product.selectedOptions[0].text.split(" — ")[0]}. Total: ${total.value}.`;
      chat.hidden = false;
      reply.textContent = `Thanks! Your sample order total is ${total.value}.`;
      reply.hidden = false;
      handoff.hidden = false;
      receipt.hidden = true;
      setStatus(status, "Sample order created. Review the chat, then try the pretend payment confirmation.", "success");
    });
    byId("waApprove").addEventListener("click", () => {
      byId("waReceiptReference").textContent = `DEMO-${Date.now().toString().slice(-6)}`;
      receipt.hidden = false;
      handoff.hidden = true;
      setStatus(status, "The sample order is marked paid in this browser only. No money moved.", "success");
    });
    byId("waReset").addEventListener("click", () => {
      window.setTimeout(() => {
        chat.hidden = true;
        reply.hidden = true;
        handoff.hidden = true;
        receipt.hidden = true;
        setStatus(status, "Adjust the basket, then create a sample order.");
        updateTotal();
      }, 0);
    });
    updateTotal();
  }

  if (document.body.dataset.demo === "paypal-payments") {
    const form = byId("paypalForm");
    const product = byId("paypalProduct");
    const quantity = byId("paypalQuantity");
    const total = byId("paypalTotal");
    const status = byId("paypalStatus");
    const itemSummary = byId("paypalItemSummary");
    const quantitySummary = byId("paypalQuantitySummary");
    const amountSummary = byId("paypalAmountSummary");
    const approve = byId("paypalApprove");
    const receipt = byId("paypalReceipt");
    const updateTotal = () => {
      const count = Math.max(1, Math.min(5, Number(quantity.value) || 1));
      quantity.value = String(count);
      total.value = formatUsd(Number(product.value) * count);
    };

    product.addEventListener("change", updateTotal);
    quantity.addEventListener("input", updateTotal);
    form.addEventListener("submit", event => {
      event.preventDefault();
      updateTotal();
      itemSummary.textContent = product.selectedOptions[0].text.split(" — ")[0];
      quantitySummary.textContent = quantity.value;
      amountSummary.textContent = total.value;
      approve.hidden = false;
      receipt.hidden = true;
      setStatus(status, "Sample order prepared. Approve it in the preview to see a pretend receipt.");
    });
    approve.addEventListener("click", () => {
      receipt.hidden = false;
      approve.hidden = true;
      byId("paypalReceiptReference").textContent = `SAMPLE-${Date.now().toString().slice(-6)}`;
      setStatus(status, "Sample checkout approved. No PayPal account or payment method was used.", "success");
    });
    byId("paypalReset").addEventListener("click", () => {
      window.setTimeout(() => {
        itemSummary.textContent = product.selectedOptions[0].text.split(" — ")[0];
        quantitySummary.textContent = quantity.value;
        amountSummary.textContent = total.value;
        approve.hidden = true;
        receipt.hidden = true;
        setStatus(status, "Choose a sample item to begin.");
        updateTotal();
      }, 0);
    });
    updateTotal();
  }

  if (document.body.dataset.demo === "whatsapp-authentication") {
    const startForm = byId("authStartForm");
    const verifyForm = byId("authVerifyForm");
    const status = byId("authStatus");
    const code = "482913";

    startForm.addEventListener("submit", event => {
      event.preventDefault();
      if (!byId("authPhone").value.trim()) {
        setStatus(status, "Enter a sample phone number to continue.", "error");
        return;
      }
      byId("authCodeNotice").hidden = false;
      byId("authDemoCode").value = code;
      verifyForm.hidden = false;
      byId("authStepOne").classList.add("done");
      byId("authStepTwo").classList.add("active");
      byId("authCode").focus();
      setStatus(status, "Your local sample code is ready. It was not sent to WhatsApp.");
    });
    verifyForm.addEventListener("submit", event => {
      event.preventDefault();
      if (byId("authCode").value.trim() !== code) {
        setStatus(status, "That code does not match the sample. Check the code displayed above.", "error");
        return;
      }
      byId("authStepTwo").classList.add("done");
      byId("authStepThree").classList.add("active", "done");
      byId("authSuccess").hidden = false;
      setStatus(status, "Sample number verified. No account was created.", "success");
    });
  }

  if (document.body.dataset.demo === "whatsapp-marketing") {
    const form = byId("campaignForm");
    const goal = byId("campaignGoal");
    const message = byId("campaignMessage");
    const consent = byId("campaignConsent");
    const send = byId("campaignSend");
    const preview = byId("campaignPreview");
    const status = byId("campaignStatus");
    const updatePreview = () => {
      const text = message.value.trim();
      preview.textContent = text ? text.replace(/\{\{\s*first_name\s*\}\}/gi, "Amina") : "Your sample message will appear here.";
      byId("campaignCount").value = `${message.value.length} / 280`;
      byId("campaignGoalPreview").textContent = goal.value;
      send.disabled = !consent.checked || !text;
      byId("campaignResults").hidden = true;
      setStatus(status, consent.checked ? "Review the message, then run the local simulation." : "Review the message and confirm consent to run a sample report.");
    };

    message.addEventListener("input", updatePreview);
    goal.addEventListener("change", updatePreview);
    consent.addEventListener("change", updatePreview);
    form.addEventListener("submit", event => {
      event.preventDefault();
      const mockAudience = 8;
      const skipped = 1;
      byId("campaignQueued").textContent = String(mockAudience - skipped);
      byId("campaignSkipped").textContent = String(skipped);
      byId("campaignResults").hidden = false;
      setStatus(status, "Simulation complete. These sample counts were not sent to a messaging provider.", "success");
    });
    updatePreview();
  }
})();
