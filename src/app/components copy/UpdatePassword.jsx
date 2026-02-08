import React, { useState } from 'react';
import { Modal, Box, Typography, TextField, Button } from '@mui/material';
import { updatePassword } from 'aws-amplify/auth';
import awsconfig from '../aws-exports';
import { Amplify } from "aws-amplify";

Amplify.configure(awsconfig);

const UpdatePasswordComponent = ({ open, onClose }) => {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleUpdatePassword = async () => {
    setIsLoading(true);
    setMessage('');
    setError('');

    try {
      await updatePassword({
        oldPassword,
        newPassword,
      });
      setMessage('Password updated successfully!');
    } catch (error) {
      setError('Error updating password: ' + error.message);
    } finally {
      setIsLoading(false);
      setOldPassword('');
      setNewPassword('');
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={{ ...modalStyle }}>
        <Typography variant="h6" component="h2">
          Update Password
        </Typography>
        <TextField
          label="Old Password"
          type="password"
          value={oldPassword}
          onChange={(e) => setOldPassword(e.target.value)}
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
        />
        {message && <Typography variant="body2" color="success.main">{message}</Typography>}
        {error && <Typography variant="body2" color="error.main">{error}</Typography>}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
          <Button onClick={onClose} sx={{ mr: 2 }}>Cancel</Button>
          <Button variant="contained" onClick={handleUpdatePassword} disabled={isLoading}>
            {isLoading ? 'Updating...' : 'Update Password'}
          </Button>
        </Box>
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

export default UpdatePasswordComponent;
