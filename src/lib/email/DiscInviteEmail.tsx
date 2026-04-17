import * as React from "react"
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Preview,
  Section,
  Text,
} from "@react-email/components"

interface DiscInviteEmailProps {
  candidateName: string
  assessmentUrl: string
}

export function DiscInviteEmail({
  candidateName,
  assessmentUrl,
}: DiscInviteEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Convite para realizar sua avaliação DISC na GoSeven.</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={logoSection}>
            <Img
              src={`${process.env.NEXT_PUBLIC_APP_URL}/logo-goseven.png`}
              alt="GoSeven"
              width="160"
              height="54"
            />
          </Section>

          <Heading style={heading}>Avaliação DISC</Heading>

          <Text style={paragraph}>
            Olá {candidateName}, você foi convidado para realizar uma avaliação de perfil DISC.
          </Text>

          <Text style={paragraph}>
            O questionário leva poucos minutos e fica disponível por 7 dias a partir deste envio.
          </Text>

          <Section style={buttonSection}>
            <Button href={assessmentUrl} style={button}>
              Iniciar avaliação
            </Button>
          </Section>

          <Text style={paragraph}>
            Se o botão não abrir, copie e cole este link no navegador:
          </Text>

          <Text style={linkText}>{assessmentUrl}</Text>

          <Text style={footer}>
            GoSeven Desenvolvimento Humano
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

const main = {
  backgroundColor: "#F5F6FA",
  fontFamily: "Arial, sans-serif",
  color: "#1F2937",
  margin: "0",
  padding: "24px 0",
}

const container = {
  backgroundColor: "#FFFFFF",
  borderRadius: "18px",
  padding: "32px",
  maxWidth: "560px",
  margin: "0 auto",
  border: "1px solid #E2E4EF",
}

const logoSection = {
  marginBottom: "20px",
}

const heading = {
  color: "#1B2165",
  fontSize: "24px",
  lineHeight: "32px",
  margin: "0 0 16px",
}

const paragraph = {
  color: "#374151",
  fontSize: "16px",
  lineHeight: "24px",
  margin: "0 0 14px",
}

const buttonSection = {
  margin: "28px 0",
}

const button = {
  backgroundColor: "#1B2165",
  borderRadius: "12px",
  color: "#FFFFFF",
  display: "inline-block",
  fontSize: "15px",
  fontWeight: "700",
  lineHeight: "15px",
  padding: "14px 24px",
  textDecoration: "none",
}

const linkText = {
  color: "#1B2165",
  fontSize: "14px",
  lineHeight: "22px",
  wordBreak: "break-all" as const,
  margin: "0 0 20px",
}

const footer = {
  color: "#6B7280",
  fontSize: "13px",
  lineHeight: "20px",
  margin: "32px 0 0",
}
