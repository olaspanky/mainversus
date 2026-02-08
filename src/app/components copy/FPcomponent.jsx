import React, { useState } from 'react';
import { Modal, Box, Typography, TextField, Button } from '@mui/material';
import { resetPassword, confirmResetPassword } from 'aws-amplify/auth';
import { useRouter } from 'next/navigation';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const ForgotPasswordModal = ({ open, onClose }) => {
  const [email, setEmail] = useState('');
  const [confirmationCode, setConfirmationCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState(1);
  const [resendLoading, setResendLoading] = useState(false);
  const [codeDeliveryDetails, setCodeDeliveryDetails] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [passwordWarning, setPasswordWarning] = useState('');

  const router = useRouter();
  const MySwal = withReactContent(Swal);

  const handleResetPassword = async () => {
    try {
      const output = await resetPassword({ username: email });
      const { nextStep } = output;
      if (nextStep.resetPasswordStep === 'CONFIRM_RESET_PASSWORD_WITH_CODE') {
        setCodeDeliveryDetails(nextStep.codeDeliveryDetails);
        setStep(2);
      } else if (nextStep.resetPasswordStep === 'DONE') {
        onClose();
      }
    } catch (error) {
      //console.error('Error resetting password:', error);
      setErrorMessage('Error resetting password. Please try again.');
    }
  };

  const handleConfirmResetPassword = async () => {
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(newPassword)) {
      setPasswordWarning('Password must contain at least 8 characters, one uppercase, one lowercase, one number, and one special character.');
      return;
    }
    try {
      await confirmResetPassword({
        username: email,
        confirmationCode: confirmationCode,
        newPassword: newPassword,
      });

      MySwal.fire({
        icon: 'success',
        title: 'Password Reset Successful',
        text: 'Your password has been reset successfully!',
        showConfirmButton: false,
        timer: 1500,
        customClass: {
          popup: 'swal-popup',
        },
        willClose: () => {
          router.push("https://versus.pbrinsight.com/pbr/home2");
          onClose();
        }
      });
    } catch (error) {
      //console.error('Error confirming reset password:', error);
      setErrorMessage('Error confirming reset password. Please try again.');
    }
  };

  

  const handleClose = () => {
    onClose();
    window.location.reload();
  };

  return (
    <Modal open={open} onClose={handleClose}>
      <Box sx={{ ...modalStyle }}>
        <Typography variant="h6" component="h2">
          {step === 1 ? 'Reset Password' : 'Confirm Reset Password'}
        </Typography>
        {step === 1 ? (
          <TextField
            label="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            fullWidth
            margin="normal"
          />
        ) : (
          <>
            <Typography variant="body2">
              Confirmation code was sent to {codeDeliveryDetails?.deliveryMedium}
            </Typography>
            <TextField
              label="Confirmation Code"
              value={confirmationCode}
              onChange={(e) => setConfirmationCode(e.target.value)}
              fullWidth
              margin="normal"
            />
            <TextField
              label="New Password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              fullWidth
              margin="normal"
              error={!!passwordWarning}
              helperText={passwordWarning}
            />
          </>
        )}
        {errorMessage && <Typography color="error">{errorMessage}</Typography>}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
          <Button onClick={handleClose} sx={{ mr: 2 }}>Cancel</Button>
          <Button className='bg-blue-500' variant="contained" onClick={step === 1 ? handleResetPassword : handleConfirmResetPassword}>
            {step === 1 ? 'Send Code' : 'Reset Password'}
          </Button>
        </Box>
        {step === 2 && (
          <Box sx={{ mt: 2 }}>
          
          </Box>
        )}
      </Box>
    </Modal>
  );
};

const modalStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4,
};

export default ForgotPasswordModal;
