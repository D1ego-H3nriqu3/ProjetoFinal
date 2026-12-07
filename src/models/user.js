import mongoose from "mongoose";
import doc from "pdfkit";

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
        required: [true, "A senha é obrigatória"],
        select: false
    },
    cargo: {
        type: String,
        enum: {
            values: ["user", "admin"],
            message: "{VALUE} não é um tipo válido"
        },
        default: "user"
}},{
    timestamps: true,
    toJSON: {
        transform: (doc, ret) => {
            delete ret.senhaHash
            return ret
    },
}
})

const Usuario = mongoose.model("Usuario", UserSchema)

export default Usuario