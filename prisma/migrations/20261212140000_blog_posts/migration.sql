-- CreateTable
CREATE TABLE "BlogPost" (
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "lang" TEXT NOT NULL DEFAULT 'en',
    "published" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "BlogPost_pkey" PRIMARY KEY ("slug")
);

-- The five posts that used to live in lib/blog.tsx, word for word, now editable in the admin.
INSERT INTO "BlogPost" ("slug", "title", "description", "body", "lang", "published", "updatedAt") VALUES
('what-is-a-perfume-decant', 'What is a perfume decant?', 'A perfume decant is a small amount of a real perfume, poured from the original bottle into a smaller one, so you can wear a scent before buying the full bottle.', 'A perfume decant is a small amount of a real perfume, poured from the original bottle into a smaller travel bottle. We don''t dilute it or change the formula, so it is the same perfume you would get in the full bottle.

## Is a decant the same as a sample?
No. A sample usually holds one or two sprays. A decant holds enough to wear the scent for days or weeks, which is how you find out how it really sits on your skin.

## Why do people buy decants?
Most people buy one to wear a perfume for a few days before deciding whether the full bottle is worth it. Others want several scents without paying for several full bottles, or simply a small bottle that fits in a bag or goes on a trip.

>> Want to try a scent before buying the bottle? Our decants start at 3 ml. | Shop decants | /products

## What sizes are there?
Our sizes start at 3 ml. Each perfume page shows the sizes on offer and the price of each, and you can see [how many sprays each size holds](/blog/how-many-sprays-in-a-perfume-decant).

[Browse the perfume decants](/products) or read [how decants work](/how-decants-work).', 'en', TIMESTAMP '2026-11-30 00:00:00', CURRENT_TIMESTAMP),
('how-many-sprays-in-a-perfume-decant', 'How many sprays are in a perfume decant?', 'It depends on the size. The table shows roughly how many sprays each I Love Decants size holds, starting from 3 ml.', 'It depends on the size of the bottle. These are the spray counts we use for each size we sell:

{{sprays}}

Your own count will vary a little with the sprayer and how fully you press it, so treat these numbers as a guide.

>> Every perfume page shows the sizes you can order and the price of each. | See sizes and prices | /products

## Which size should I choose?
If you only want to try a scent, the smallest size is enough for several days of wear. If you already know you like it, pick a bigger size so it lasts longer.', 'en', TIMESTAMP '2026-11-30 00:00:00', CURRENT_TIMESTAMP),
('how-to-buy-perfume-decants-in-bangladesh', 'How do you buy perfume decants in Bangladesh?', 'Pick a perfume and a size on our website, then pay cash when it arrives. Delivery takes 1 to 2 days inside Dhaka and 2 to 4 days outside Dhaka.', 'You pick a perfume and a size on our website, place the order, and pay cash when it arrives. You don''t pay anything in advance.

## Step by step
1. Open [the shop](/products) and pick a perfume.
2. Choose a size and add it to your bag.
3. At checkout, enter your name, phone number and address.
4. Pay the rider in cash when your order arrives.

>> Ready? Pick a perfume now and pay when it arrives. | Start shopping | /products

## How much is delivery, and how long does it take?
- Inside Dhaka city: {{delivery-dhaka}}, usually 1 to 2 business days after we confirm your order.
- Outside Dhaka: {{delivery-outside}}, usually 2 to 4 business days, depending on your area.

You see the delivery charge at checkout before you place the order.

## Can I return a decant?
We open and fill each decant to order, so we can''t take it back once it is delivered. If you''re unsure about a scent, [ask us before you buy](/contact). The full policy is on the [Delivery & Returns](/delivery-returns) page.

>> Not sure which scent to pick? Tell us what you like and we will help. | Ask us | /contact', 'en', TIMESTAMP '2026-11-30 00:00:00', CURRENT_TIMESTAMP),
('how-to-store-a-perfume-decant', 'How should you store a perfume decant?', 'Keep it somewhere cool, out of direct sunlight and steamy bathrooms, and stand it upright. Stored like that, a decant keeps as well as the original bottle.', 'Store a decant the way you would store any perfume: somewhere cool, away from direct sunlight, heat and steamy bathrooms, with the bottle standing upright. Kept like that, a decant lasts as well as the original bottle.

## Why keep it upright?
A standing bottle has less contact with air, which helps the scent stay true.

>> Looking for your next scent? Try it in a small size first. | Browse perfumes | /products

## Wear it before you judge it
A perfume shifts a little with your skin, so give it a proper wear before you decide how you feel about it.

Read more in [how decants work](/how-decants-work).', 'en', TIMESTAMP '2026-11-30 00:00:00', CURRENT_TIMESTAMP),
('perfume-decant-ki', 'পারফিউম ডেক্যান্ট কী?', 'পারফিউম ডেক্যান্ট হলো আসল পারফিউমের বোতল থেকে ছোট বোতলে ঢালা একই পারফিউম, যাতে পুরো বোতল কেনার আগে আপনি সেটি ব্যবহার করে দেখতে পারেন।', 'পারফিউম ডেক্যান্ট হলো আসল (অরিজিনাল) পারফিউমের বোতল থেকে ছোট একটি বোতলে ঢালা একই পারফিউম। আমরা এতে কিছু মেশাই না, ফর্মুলাও বদলাই না, তাই পুরো বোতলে যে পারফিউম পেতেন, এটিও সেটিই।

## স্যাম্পল আর ডেক্যান্ট কি একই?
না। স্যাম্পলে সাধারণত এক-দুইবার স্প্রে করার মতো পারফিউম থাকে। ডেক্যান্টে এতটা থাকে যে কয়েক দিন বা কয়েক সপ্তাহ ধরে ব্যবহার করে বোঝা যায় আপনার গায়ে পারফিউমটি কেমন লাগে।

## কেন মানুষ ডেক্যান্ট কেনে?
বেশিরভাগ মানুষ পুরো বোতল কেনার আগে কয়েক দিন পারফিউমটি ব্যবহার করে দেখতে ডেক্যান্ট কেনেন। কেউ কেউ কয়েকটি পুরো বোতলের দাম না দিয়েই কয়েকটি পারফিউম রাখতে চান, আবার কেউ ব্যাগে বা ভ্রমণে একটি ছোট বোতল সঙ্গে রাখতে চান।

>> পুরো বোতল কেনার আগে চেষ্টা করে দেখতে চান? আমাদের ডেক্যান্ট শুরু 3 ml থেকে। | ডেক্যান্ট দেখুন | /products

## কোন সাইজ পাওয়া যায়?
আমাদের সাইজ শুরু হয় 3 ml থেকে। প্রতিটি পারফিউমের পেজে কোন কোন সাইজ আছে আর প্রতিটির দাম দেখা যায়। ঢাকার ভেতরে সাধারণত 1 থেকে 2 দিনে আর ঢাকার বাইরে 2 থেকে 4 দিনে ডেলিভারি হয়, আর পণ্য হাতে পেয়ে টাকা দেবেন (ক্যাশ অন ডেলিভারি)।

[সব পারফিউম ডেক্যান্ট দেখুন](/products)।', 'bn', TIMESTAMP '2026-11-30 00:00:00', CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO NOTHING;
