import { Box, Modal, Typography } from "@mui/material";
// import { useState, useEffect } from "react";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: "500px",
  maxHeight: "90%",
  overflow: "auto",
  bgcolor: "background.paper",
  borderRadius: "5px",
  p: 0.5,
};

const UploadFileViewModal = ({ open, setOpen, path }) => {
  // console.log("path in UploadFileViewModal:", path);
  // console.log(typeof path, "type of path in UploadFileViewModal");

  const handleClose = () => {
    setOpen(false);
  };

  const getFileExtension = (path) => {
    return path?.split(".").pop()?.toLowerCase();
  };

  const fileExtension = getFileExtension(path);

  return (
    <Modal open={open} onClose={handleClose}>
      <Box sx={style}>
        {["jpg", "jpeg", "png", "svg", "webp"].includes(fileExtension) ? (
          <img src={path} style={{ width: "100%" }} alt="Uploaded File" />
        ) : ["pdf", "csv", "xlsx"].includes(fileExtension) ? (
          <object
            data={path}
            // type="application/pdf"
            width="100%"
            height="500px"
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "100%",
                p: 2,
                gap: 0.5,
              }}
            >
              <Typography> File cannot be displayed.</Typography>
              <a href={path} target="_blank" rel="noopener noreferrer">
                Click here to download
              </a>
            </Box>
          </object>
        ) : path === "null" || path === "undefined" ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "100%",
              p: 2,
              gap: 0.5,
            }}
          >
            <Typography>No File Found.</Typography>
          </Box>
        ) : (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "100%",
              p: 2,
              gap: 0.5,
            }}
          >
            Unsupported File Type.
          </Box>
        )}
      </Box>
    </Modal>
  );
};

export default UploadFileViewModal;

// import { Box, Modal, Typography } from "@mui/material";
// import { useState, useEffect } from "react";

// const style = {
//     position: "absolute",
//     top: "50%",
//     left: "50%",
//     transform: "translate(-50%, -50%)",
//     width: "500px",
//     bgcolor: "background.paper",
//     borderRadius: "4px",
//     p: 0.5,
// };

// const fetchFileWithAuth = async (url: string, token: string): Promise<string | undefined> => {
//     try {
//         const response = await fetch(url, {
//             headers: {
//                 Authorization: `Bearer ${token}`,
//             },
//         });
//         if (!response.ok) return undefined;
//         const blob = await response.blob();
//         return URL.createObjectURL(blob);
//     } catch {
//         return undefined;
//     }
// };

// interface UploadFileViewModalProps {
//     open: boolean;
//     setOpen: (open: boolean) => void;
//     path: string;
// }

// const UploadFileViewModal = ({ open, setOpen, path }: UploadFileViewModalProps) => {

//     const token = localStorage.getItem('token') || '';
//     const [fileUrl, setFileUrl] = useState<string | undefined>(undefined);

//     useEffect(() => {
//         let isMounted = true;
//         if (open && path) {
//             fetchFileWithAuth(path, token).then(url => {
//                 if (isMounted) setFileUrl(url);
//             });
//         } else {
//             setFileUrl(undefined);
//         }
//         return () => {
//             isMounted = false;
//             if (fileUrl) {
//                 URL.revokeObjectURL(fileUrl);
//             }
//         };
//         // eslint-disable-next-line react-hooks/exhaustive-deps
//     }, [open, path, token]);

//     const handleClose = () => {
//         setOpen(false);
//     };

//     const getFileExtension = (path: string) => {
//         return path?.split('.').pop()?.toLowerCase();
//     };

//     const fileExtension = getFileExtension(path);

//     return (
//         <Modal
//             open={open}
//             onClose={handleClose}
//         >
//             <Box sx={style}>
//                 {['jpg', 'jpeg', 'png', 'svg', 'webp'].includes(fileExtension) ? (
//                     <img src={fileUrl} style={{ width: '100%' }} alt="Uploaded File" />
//                 ) : ['pdf', 'csv', 'xlsx'].includes(fileExtension) ? (
//                     <object
//                         data={fileUrl}
//                         type="application/pdf"
//                         width="100%"
//                         height="500px"
//                     >
//                 <Box sx={{
//                     display: 'flex',
//                     justifyContent: 'center',
//                     alignItems: 'center',
//                     height: '100%',
//                     p:2,
//                     gap: 0.5,
//                 }}>
//                     <Typography> File cannot be displayed.</Typography>
//                     <a href={path} target="_blank" rel="noopener noreferrer">
//                         Click here to download
//                     </a>
//                 </Box>
//             </object>

//                 ) : path == null ? (
//                     <Box sx={{
//                         display: 'flex',
//                         justifyContent: 'center',
//                         alignItems: 'center',
//                         height: '100%',
//                         p: 2,
//                         gap: 0.5,
//                     }}>
//                     <Typography>No File Found.</Typography>
//                     </Box>
//                 ): (
//                     <Box sx={{
//                         display: 'flex',
//                         justifyContent: 'center',
//                         alignItems: 'center',
//                         height: '100%',
//                         p: 2,
//                         gap: 0.5,
//                     }}>Unsupported File Type.</Box>
//                 )}
//             </Box>
//         </Modal>
//     );
// };

// export default UploadFileViewModal;
