
import * as React from 'react';
import Box from '@mui/material/Box';
import Modal from '@mui/material/Modal';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Button from '@mui/material/Button';
// import Typography from '@mui/material/Typography';
import AccountingPendingTrxns from 'components/AllPendingTrxnList/AccountingPendingTrxns';
import AdminPendingTrxns from 'components/AllPendingTrxnList/AdminPendingTrxns';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 600,
  maxHeight: '80vh',
  overflowY: 'auto',
  bgcolor: 'background.paper',
  boxShadow: 24,
  borderRadius: 3,
  px: 2,
  pb: 1,   
};

interface StepperProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  includeAdmin?: boolean;
  handleProceed?: () => void;
  adminData?: any[];
  accountingData?: any[]; 
}

const AllPostingStepperModal: React.FC<StepperProps> = ({
    open,
    setOpen,
    includeAdmin,
    handleProceed,
    adminData,
    accountingData
}) => {

    const [activeStep, setActiveStep] = React.useState(0);
    
    const steps = [];
    if (accountingData?.length > 0) {
        steps.push('Accounting Pending Transaction');
    }
    if (includeAdmin && adminData?.length > 0) {
        steps.push('Admin Pending Transaction');
    }

const stepComponents: React.ReactNode[] = [
  //  <AccountingPendingTrxns key="accounting" />,
  // <AdminPendingTrxns key="admin" /> 
  accountingData?.length > 0 && 
    <AccountingPendingTrxns key="accounting" />
  ,
  includeAdmin && adminData?.length > 0 && 
    <AdminPendingTrxns key="admin" />
].filter(Boolean);


  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
    if (activeStep === steps.length - 1 && handleProceed) {
        handleProceed();
        setActiveStep(0); 
    }
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleClose = () => {
    setOpen(false);
  };

  return (
      <Modal
        sx={{ borderRadius: 5 }}
        open={open}
        onClose={handleClose}
        aria-labelledby="child-modal-title"
        aria-describedby="child-modal-description"
      >
    <Box sx={style}>
      <Stepper activeStep={activeStep} sx={{
        mt:3,
      }}>
        {steps.map((label, index) => {
          const stepProps: { completed?: boolean } = {};
          const labelProps: {
            optional?: React.ReactNode;
          } = {};
            if (activeStep === index) {
                stepProps.completed = false; 
            } else if (activeStep > index) {
                stepProps.completed = true; 
            } else {
                stepProps.completed = false; 
            }
          return (
            <Step key={label} {...stepProps}>
              <StepLabel {...labelProps}>{label}</StepLabel>
            </Step>
          );
        })}
      </Stepper>
        <React.Fragment>

            <Box sx={{ p: 2 }}>
                {stepComponents[activeStep]}
            </Box>

          <Box sx={{ display: 'flex', flexDirection: 'row', pb: 2 }}>
            <Button
              color="inherit"
              disabled={activeStep === 0}
              onClick={handleBack}
              sx={{ mr: 1 }}
            >
              Back
            </Button>
            <Box sx={{ flex: '1 1 auto' }} />
            
            <Button
            sx={{
              backgroundColor: `${activeStep === steps.length - 1 ? "red" : '#1976d2'}`,
              color: 'white',
              '&:hover': {
                backgroundColor: `${activeStep === steps.length - 1 ? '#0d3a6b' : '#115293'}`,
              },
            }}
               
            onClick={handleNext} >
              {activeStep === steps.length - 1 ? 'Proceed' : 'Next'}
            </Button>
          </Box>
        </React.Fragment>
          
        </Box>
      </Modal>
  );
};
export default AllPostingStepperModal;








