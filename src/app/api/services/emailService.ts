import nodemailer from "nodemailer";
import handlebars from "handlebars";
import fs from "fs";
import path from "path";
import logger from "../utils/logger";
import CONSTANT from "../utils/const";
import type { ISiteOrder } from "../models/SiteOrder";

/**
 * All outgoing mail. Credentials come from EMAIL_USER / EMAIL_PASS (a Gmail app password); with neither set, sends are
 * skipped and logged, so development and tests never need a mailbox. Mail is fire-and-forget: a delivery problem is
 * logged and never fails the request that triggered it.
 */
const TEMPLATE_DIR = path.join(process.cwd(), "src", "app", "api", "templates");

function transporter() {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  if (!user || !pass || process.env.NODE_ENV === CONSTANT.TEST) return null;
  return { user, t: nodemailer.createTransport({ service: "gmail", auth: { user, pass } }) };
}

/**
 * The From header: SMTP_FROM_NAME <SMTP_FROM_EMAIL> when set, otherwise the sending account. nodemailer quotes the name.
 * Gmail only keeps a different From address when it is a verified "Send mail as" address of that account.
 */
function sender(user: string) {
  const address = process.env.SMTP_FROM_EMAIL?.trim() || user;
  const name = process.env.SMTP_FROM_NAME?.replace(/[\r\n"]/g, "").trim();
  return name ? { name, address } : address;
}

const escapeHtml =(s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

/** Renders templates/<name>.html with Handlebars and mails it. Callers may pass a legacy path; only the file name is used. */
export function sendMailToClient(mailAddress: string, subject: string, mailTemplate: string, templateParameter: Record<string, unknown>) {
  const mail = transporter();
  if (!mail) {
    logger.info(`Mail skipped (EMAIL_USER / EMAIL_PASS not set): "${subject}" to ${mailAddress}`);
    return;
  }
  const source = fs.readFileSync(path.join(TEMPLATE_DIR, path.basename(mailTemplate)), "utf-8");
  const html = handlebars.compile(source)(templateParameter);
  mail.t.sendMail({ from: sender(mail.user), to: mailAddress, subject, html }).then(
    () => logger.info(`${CONSTANT.EMAIL_SEND} ${mailAddress}`),
    (err) => logger.error(`Mail to ${mailAddress} failed: ${err?.message ?? err}`)
  );
}

export async function sendContactNotificationToAdmin(m: { name: string; email: string; subject?: string; message: string }) {
  const mail = transporter();
  if (!mail) return;
  await mail.t.sendMail({
    from: sender(mail.user),
    to: process.env.CONTACT_NOTIFY_EMAIL || mail.user,
    replyTo: m.email,
    subject: `Website contact: ${m.subject || "New message"}`,
    html: `<p><strong>${escapeHtml(m.name)}</strong> (${escapeHtml(m.email)})</p><p>${escapeHtml(m.message).split("\n").join("<br>")}</p>`,
  });
}

const rupees = (minor: number) => `₹${(minor / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/**
 * WooCommerce's two "order paid" e-mails: "Your TNSF order has been received!" to the customer and "New order #…" to the
 * shop (ORDER_NOTIFY_EMAIL, else CONTACT_NOTIFY_EMAIL, else the sending account). Called once, when an order becomes paid.
 */
export function sendOrderEmails(order: Pick<ISiteOrder, "number" | "items" | "total" | "billing" | "customerEmail" | "customerNote" | "payment" | "createdAt">) {
  const b = order.billing ?? {};
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://tnsf.co.in").replace(/\/+$/, "");
  const subtotal = (order.items ?? []).reduce((n, i) => n + (i.subtotal ?? i.total ?? 0), 0);
  const common = {
    number: order.number,
    date: new Date(order.createdAt ?? Date.now()).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }),
    items: (order.items ?? []).map((i) => ({
      name: i.name,
      quantity: i.quantity,
      total: rupees(i.total ?? 0),
      // Order lines store option names in lower case ("class"); WooCommerce prints the label ("Class").
      options: Object.entries(i.options ?? {}).map(([k, v]) => `${k.charAt(0).toUpperCase()}${k.slice(1)}: ${v}`).join(", "),
    })),
    subtotal: rupees(subtotal),
    total: rupees(order.total ?? 0),
    paymentMethod: order.payment?.methodTitle || "Razorpay",
    note: order.customerNote || "",
    billingLines: [[b.firstName, b.lastName].filter(Boolean).join(" "), b.company, b.address1, b.address2, [b.city, b.postcode].filter(Boolean).join(" "), b.state, b.phone, b.email].filter(Boolean),
    siteUrl: site,
    siteHost: site.replace(/^https?:\/\//, ""),
  };
  const customer = order.customerEmail || b.email;
  if (customer) {
    sendMailToClient(customer, "Your TNSF order has been received!", "order-received.html", { ...common, heading: "Thank you for your order", firstName: b.firstName || "there" });
  }
  const shop = process.env.ORDER_NOTIFY_EMAIL || process.env.CONTACT_NOTIFY_EMAIL || process.env.EMAIL_USER;
  if (shop) {
    sendMailToClient(shop, `[TNSF]: New order #${order.number}`, "order-received.html", {
      ...common,
      heading: `New Order: #${order.number}`,
      forShop: true,
      customerName: [b.firstName, b.lastName].filter(Boolean).join(" ") || customer || "a customer",
    });
  }
}
