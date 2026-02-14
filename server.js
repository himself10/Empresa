import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

dotenv.config();

const app = express();
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.static(path.join(__dirname, "public")));

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
const resend = new Resend(process.env.RESEND_KEY);

app.post("/api/contact", async (req, res) => {
    const { name, email, business, details } = req.body;

    // Guardar en base de datos
    await supabase.from("leads").insert([{ name, email, business, details }]);

    // Enviar email
    await resend.emails.send({
        from: "onboarding@resend.dev",
        to: process.env.NOTIFY_EMAIL,
        subject: "Nuevo Lead",
        html: `<p>Nuevo cliente:</p>
               <p>${name} - ${email}</p>
               <p>${business}</p>
               <p>${details}</p>`
    });

    res.json({ message: "Solicitud enviada correctamente 🚀" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Servidor iniciado"));
