export const contactEmailTemplate = (data) => {

return `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8" />
<title>New Contact Request</title>
</head>

<body style="margin:0; padding:0; background:#f3e8dc; font-family:Arial, sans-serif;">

<table width="100%" cellpadding="0" cellspacing="0">
<tr>
<td align="center">

<!-- Main Card -->
<table width="600" cellpadding="0" cellspacing="0"
style="background:#ffffff; margin:30px 0; border-radius:10px; overflow:hidden;">

<!-- Header -->
<tr>
<td style="padding:25px 30px 10px 30px;">
<h2 style="color:#F97316; margin:0;">
New Contact Request from Sherif Moves Website! 🎉
</h2>

<p style="margin:8px 0 0 0; color:#555;">
A user has submitted a contact request from the website.
</p>
</td>
</tr>

<!-- Greeting -->
<tr>
<td style="padding:10px 30px;">
<p style="margin:0; font-size:16px;">
Hello <strong style="color:#F97316;">Admin</strong>,
</p>

<p style="margin-top:8px; color:#555;">
Here are the details of the contact request:
</p>
</td>
</tr>

<!-- Contact Details Section -->
<tr>
<td align="center" style="background:#f7d3ad; padding:25px 0;">

<table cellpadding="6" cellspacing="0" width="85%" style="font-size:14px; color:#333;">
<tr>
<td style="font-weight:bold;">Name</td>
<td>${data.name}</td>
</tr>

<tr>
<td style="font-weight:bold;">Mobile</td>
<td>${data.mobile_number}</td>
</tr>

<tr>
<td style="font-weight:bold;">Email</td>
<td>${data.email}</td>
</tr>

<tr>
<td style="font-weight:bold;">Location</td>
<td>${data.location}</td>
</tr>

<tr>
<td style="font-weight:bold;">Reason</td>
<td>${data.reason}</td>
</tr>

</table>

</td>
</tr>

<!-- Footer Content -->
<tr>
<td style="padding:20px 30px; color:#555;">

<p style="margin:0;">
Please review this request and respond to the user if required.
</p>

<p style="margin-top:20px;">
Thanks,<br/>
<strong>Sherif Moves Website</strong>
</p>

</td>
</tr>

</table>

<!-- Bottom Footer -->
<table width="600" cellpadding="0" cellspacing="0">
<tr>
<td align="center" style="font-size:12px; color:#777;">
© ${new Date().getFullYear()} Sherif Moves. All rights reserved
</td>
</tr>
</table>

</td>
</tr>
</table>

</body>
</html>
`;
};