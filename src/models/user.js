import mongoose from "mongoose";

let UserSchema = new mongoose.Schema({
    nome: {
        type: String,
        required: [true, "O nome do usuário é obrigatório!"],
        trim: true
    },
    email: {
        type: String,
        required: [true, "O email do usuário é obrigatório!"],
        trim: true,
        lowercase: true,
        unique: true
    },
    senhaHash: {
        type: String,
        required: true
        
    },
    cargo: {
        type: String,
        enum: {
            values: ["user", "admin"],
            message: "{VALUE} não é um tipo válido"
        },
        default: "user"
    }
})

const Usuario = mongoose.model("Usuario", UserSchema)

export default Usuario