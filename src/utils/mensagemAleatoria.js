import random from "random"

export default async function mensagemAleatoria(vaga, nome){
    let aleatorio = random.int(1, 3)

    if(aleatorio === 1){
        let mensagem = `Olá candidato(a): ${nome}!
        É com muito entusiasmo que informamos que você foi aprovado(a) no nosso processo seletivo para a vaga de ${vaga}!
        O seu perfil e as suas respostas se destacaram bastante durante o processo.
        Em breve, entraremos em contato com os detalhes sobre os próximos passos e a documentação necessária para a contratação.
        Parabéns e seja muito bem-vindo(a) à equipe!`
        return mensagem
    }else if(aleatorio === 2){
        let mensagem = `"Olá candidato(a): ${nome}!
        Agradecemos imensamente pelo seu tempo, dedicação e interesse em participar do nosso processo seletivo para a vaga de ${vaga}.
        Analisamos todos os perfis com muito cuidado, mas, infelizmente, neste momento decidimos seguir com outros candidatos cujas experiências atendiam mais especificamente às necessidades atuais da nossa equipe.
        O seu currículo permanecerá em nosso banco de talentos para futuras oportunidades que venham a surgir. Desejamos muito sucesso em sua jornada profissional!"`
        return mensagem
    }else{
        let mensagem = `Olá, canditato(a): ${nome}!
        Confirmamos o recebimento dos seus dados e agradecemos por participar do nosso processo seletivo para a vaga de ${vaga}.
        O seu currículo e as suas respostas já estão em análise pela nossa equipe de recrutamento. Esse processo de avaliação costuma levar alguns dias, mas entraremos em contato assim que tivermos uma atualização sobre o seu status.
        Agradecemos a sua paciência e o seu interesse em fazer parte da nossa equipe!`
        return mensagem
    }

}