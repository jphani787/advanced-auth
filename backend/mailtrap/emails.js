import {sender, mailtrapClient} from "./mailtrap.config.js";
import { 
    VERIFICATION_EMAIL_TEMPLATE, 
    PASSWORD_RESET_REQUEST_TEMPLATE, 
    PASSWORD_RESET_SUCCESS_TEMPLATE } from "./emailTemplate.js";
    
export const sendVerificationEmail = async (email, verification) => {
    const recipient = [{email}];
    try{
        const responce = await mailtrapClient.send({
            from: sender,
            to: recipient,
            subject: "Verify your email",
            html: VERIFICATION_EMAIL_TEMPLATE.replace("{verificationCode}", verification),
            category: "Email Verification",
        });
        console.log('Email sent successfully', responce);
    }catch(err){
        console.error(`Error sending verification email: ${err}`);
        throw new Error(`Error sending verification email: ${err}`);
    }
}

export const sendWelcomeMail = async (email, name)=>{
    const recipient = [{email}];
    try{
        const responce = await mailtrapClient.send({
            from: sender,
            to: recipient,
            template_uuid: "fc667f66-3228-400f-81a2-41047ccda970",
            template_variables: {
                "company_info_name": "Auth Company",
                "name": name
            }
        });
        console.log('welcome Email sent successfully', responce);
    }catch(err){
        console.error(`Error welcome email: ${err}`);
        throw new Error(`Error welcome email: ${err}`);
    }
}

export const sendPasswordResetMail = async(email, link) => {
    const recipient = [{email}];
    try{
        const responce = await mailtrapClient.send({
            from: sender,
            to: recipient,
            subject: "Reset your password",
            html: PASSWORD_RESET_REQUEST_TEMPLATE.replace("{resetURL}", link),
            category: "Password reset",
        });
        console.log('Reset password Email sent successfully', responce);
    }catch(err){
        console.error(`Error sending Reset password email: ${err}`);
        throw new Error(`Error sending Reset password email: ${err}`);
    }
}

export const sendResetSuccessMail = async (email) => {
    const recipient = [{email}];
    try{
        const responce = await mailtrapClient.send({
            from: sender,
            to: recipient,
            subject: "Password reset Successfully",
            html: PASSWORD_RESET_SUCCESS_TEMPLATE,
            category: "Password reset",
        });
        console.log('Password Reset Email sent successfully', responce);
    }catch(err){
        console.error(`Error sending password reset email: ${err}`);
        throw new Error(`Error sending password reset email: ${err}`);
    }
}