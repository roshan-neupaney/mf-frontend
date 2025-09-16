import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useTheme } from "@mui/material";
import CircularProgress from "@mui/material/CircularProgress";
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  Checkbox,
  Paper,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import InputAdornment from "@mui/material/InputAdornment";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import {
  usePatchUserRoles,
  usePostUserRoles,
  useGetUserRolesList,
  useGetUserPermissions,
  useDeleteUserRoles,
} from "services/UserManagementServices/UserManagemenServices";
import SuccessBar from "components/Snackbar/SuccessBar";
import ErrorBar from "components/Snackbar/ErrorBar";
import axios from "axios";
import { colorTokens } from "../../../theme";
import ConfirmationModal from "components/ConfirmationModal/ConfirmationModal";

// Memoized TableRow component to prevent unnecessary re-renders
interface MemoizedTableRowProps {
  perm: {
    id: number;
    name: string;
  };
  allServiceMethods: string[];
  currentRole: {
    permissions: {
      id: number;
      userpermissions: {
        service_method: string;
      }[];
    }[];
  } | null;
  AllPermissionList:
    | {
        responseData: {
          id: number;
          userpermissions: {
            service_method: string;
          }[];
        }[];
      }
    | undefined;
  onPermissionChange: (permissionId: number, serviceMethod: string) => void;
  theme: any;
}

// eslint-disable-next-line react-refresh/only-export-components
const MemoizedTableRow = React.memo(
  ({
    perm,
    allServiceMethods,
    currentRole,
    AllPermissionList,
    onPermissionChange,
    theme,
  }: MemoizedTableRowProps) => (
    <TableRow sx={{ p: 0.5 }} key={perm.id}>
      <TableCell
        sx={{
          color: theme.palette.grey[600],
          p: 1,
          fontWeight: 500,
          display: "flex",
          alignItems: "center",
        }}
      >
        <Checkbox
          // sx={{ p: 00.5 }}
          checked={
        // Checked if all service_methods for this permission are checked in currentRole
        AllPermissionList?.responseData
          ?.find((p) => p.id === perm.id)
          ?.userpermissions.every((userPerm) =>
            currentRole?.permissions.some(
          (rolePerm) =>
            rolePerm.id === perm.id &&
            rolePerm.userpermissions.some(
              (rp) => rp.service_method === userPerm.service_method
            )
            )
          ) ?? false
          }
        //   indeterminate={
        // // Indeterminate if some but not all service_methods are checked
        // (() => {
        //   const allMethods =
        //     AllPermissionList?.responseData.find((p) => p.id === perm.id)
        //   ?.userpermissions.map((up) => up.service_method) || [];
        //   const checkedCount = allMethods.filter((method) =>
        //     currentRole?.permissions.some(
        //   (rolePerm) =>
        //     rolePerm.id === perm.id &&
        //     rolePerm.userpermissions.some(
        //       (rp) => rp.service_method === method
        //     )
        //     )
        //   ).length;
        //   return checkedCount > 0 && checkedCount < allMethods.length;
        // })()
        //   }

          onChange={(_, checked) => {
        // When checked, add all service_methods for this permission to currentRole
        // When unchecked, remove all service_methods for this permission from currentRole
        const allMethods =
          AllPermissionList?.responseData.find((p) => p.id === perm.id)
            ?.userpermissions.map((up) => up.service_method) || [];
        allMethods.forEach((method) => {
          // Only update if the state would change
          const isChecked = currentRole?.permissions.some(
            (rolePerm) =>
          rolePerm.id === perm.id &&
          rolePerm.userpermissions.some(
            (rp) => rp.service_method === method
          )
          );
          if (checked && !isChecked) {
            onPermissionChange(perm.id, method);
          }
          if (!checked && isChecked) {
            onPermissionChange(perm.id, method);
          }
        });
          }}
        />
        {perm.name}
      </TableCell>
      {allServiceMethods.map((method) => (
        <TableCell
          sx={{ p: 1, textAlign: "center" }}
          key={`${perm.id}-${method}`}
        >
          <Checkbox
            disabled={
              !AllPermissionList?.responseData.some(
                (rolePerm) =>
                  rolePerm.id === perm.id &&
                  rolePerm.userpermissions.some(
                    (userPerm) => userPerm.service_method === method
                  )
              )
            }
            checked={currentRole?.permissions.some(
              (rolePerm) =>
                rolePerm.id === perm.id &&
                rolePerm.userpermissions.some(
                  (userPerm) => userPerm.service_method === method
                )
            )}
            onChange={() => onPermissionChange(perm.id, method)}
          />
        </TableCell>
      ))}
    </TableRow>
  ),
  (prevProps, nextProps) => {
    // Custom comparison function to prevent unnecessary re-renders
    return (
      prevProps.perm.id === nextProps.perm.id &&
      JSON.stringify(prevProps.currentRole?.permissions) ===
        JSON.stringify(nextProps.currentRole?.permissions) &&
      JSON.stringify(prevProps.allServiceMethods) ===
        JSON.stringify(nextProps.allServiceMethods)
    );
  }
);

// Memoized ListItem component
interface MemoizedListItemProps {
  role: {
    name: string;
  };
  index: number;
  selectedRoleIndex: number;
  onClick: (index: number) => void;
  theme: any;
}

// eslint-disable-next-line react-refresh/only-export-components
const MemoizedListItem: React.FC<MemoizedListItemProps> = React.memo(
  ({ role, index, selectedRoleIndex, onClick, theme }) => (
    <ListItem
      sx={{
        borderRadius: "5px",
        mb: 1,
        color: theme.palette.grey[600],
        fontWeight: 800,
        px: 1.5,
        py: 0.2,

        "&.MuiListItem-button": {
          backgroundColor:
            index === selectedRoleIndex
              ? colorTokens.mainColor[50]
              : "transparent",
          color:
            index === selectedRoleIndex
              ? colorTokens.mainColor[800]
              : theme.palette.grey[600],
          // fontWeight: index === selectedRoleIndex ? 800 : 500,
        },
        "& .MuiListItemText-primary": {
          fontWeight: index === selectedRoleIndex ? 700 : 500,
        },
        "&:hover": { backgroundColor: theme.palette.grey[200] },
      }}
      button
      selected={index === selectedRoleIndex}
      onClick={() => onClick(index)}
    >
      <ListItemText primary={role.name} />
    </ListItem>
  )
);

// eslint-disable-next-line react-refresh/only-export-components
const RoleAssignment = () => {
  const theme = useTheme();
  const [roles, setRoles] = useState([]);
  const [selectedRoleIndex, setSelectedRoleIndex] = useState(0);
  const [currentRole, setCurrentRole] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [dataUpdated, setDataUpdated] = useState(false);
  const [successBarOpen, setSuccessBarOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorBarOpen, setErrorBarOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [openConfirmationModal, setOpenConfirmationModal] = useState(false);

  const { data: AllPermissionList, refetch, isLoading: PermissionListLoading } = useGetUserPermissions();
  const { data: userRolesList, refetch: UserRoleListRefetch, isLoading: UserRoleListLoading } = useGetUserRolesList();
  const { mutate: postUserRoles, isPending: postPending } = usePostUserRoles();
  const { mutate: patchUserRoles, isPending: patchPending } = usePatchUserRoles(
    roles[selectedRoleIndex]?.id
  );
  const { mutate: deleteUserRoles, isPending } = useDeleteUserRoles(
    roles[selectedRoleIndex]?.id
  );

  // Debounced search term update
  const debouncedSetSearchTerm = useCallback((value) => {
    const timeoutId = setTimeout(() => {
      setSearchTerm(value);
    }, 100);
    return () => clearTimeout(timeoutId);
  }, []);

  // Memoized service methods calculation
  // const allServiceMethods: string[] = useMemo(() => {
  //   if (!roles.length) return [];
  //   const methods = new Set<string>();
  //   roles.forEach((role) =>
  //     role?.permissions?.forEach((perm) =>
  //       perm?.userpermissions?.forEach((userPerm) =>
  //         methods.add(userPerm.service_method)
  //       )
  //     )
  //   );
  //   return Array.from(methods);
  // }, [roles]);


  const allServiceMethods: string[] = useMemo(() => { 
    const methods = new Set<string>();
    AllPermissionList?.responseData.forEach((role) =>
        role?.userpermissions?.forEach((userPerm) =>
          methods?.add(userPerm?.service_method)
      )
    );
    return Array.from(methods);
  }, [AllPermissionList]);


  // Memoized filtered permissions
  const filteredPermissions = useMemo(() => {
    if (!searchTerm || !AllPermissionList?.responseData)
      return AllPermissionList?.responseData;
    return AllPermissionList.responseData.filter((permission) =>
      permission.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [AllPermissionList, searchTerm]);

  // Optimized permission change handler
  const handlePermissionChange = useCallback(
    (permissionId, serviceMethod) => {
      setDataUpdated(true);
      setCurrentRole((prevRole) => {
        if (!prevRole) return null;

        const matchingPermission = AllPermissionList?.responseData.find(
          (perm) => perm.id === permissionId
        );
        const matchingUserPermission = matchingPermission?.userpermissions.find(
          (userPerm) => userPerm.service_method === serviceMethod
        );

        const existingPermission = prevRole.permissions.find(
          (perm) => perm.id === permissionId
        );

        if (!existingPermission) {
          return {
            ...prevRole,
            permissions: [
              ...prevRole.permissions,
              {
                id: permissionId,
                name: matchingPermission?.name || "",
                service_type: matchingPermission?.service_type || "",
                userpermissions: [
                  {
                    id: matchingUserPermission?.id || null,
                    service_method: serviceMethod,
                  },
                ],
              },
            ],
          };
        }

        return {
          ...prevRole,
          permissions: prevRole.permissions.map((perm) => {
            if (perm.id !== permissionId) return perm;

            const isChecked = perm.userpermissions.some(
              (userPerm) => userPerm.service_method === serviceMethod
            );

            return {
              ...perm,
              userpermissions: isChecked
                ? perm.userpermissions.filter(
                    (userPerm) => userPerm.service_method !== serviceMethod
                  )
                : [
                    ...perm.userpermissions,
                    {
                      id: matchingUserPermission?.id || null,
                      service_method: serviceMethod,
                    },
                  ],
            };
          }),
        };
      });
    },
    [AllPermissionList]
  );

  // Optimized role name/description update
  const handleRoleUpdate = useCallback((field, value) => {
    setDataUpdated(true);
    setCurrentRole((prev) => ({
      ...prev,
      [field]: value,
    }));
  }, []);

  useEffect(() => {
    if (userRolesList?.responseData) {
      setRoles(userRolesList.responseData);
      setCurrentRole(userRolesList.responseData[0] || null);
    }
  }, [userRolesList]);

  const handleAddRole = useCallback(() => {
    setDataUpdated(true);
    const newRole = {
      name: `New Role ${roles.length + 1}`,
      description: "",
      permissions: [],
    };
    setRoles((prevRoles) => [...prevRoles, newRole]);
    setSelectedRoleIndex(roles.length);
    setCurrentRole(newRole);
  }, [roles]);

  const handleRoleClick = useCallback(
    (index) => {
      setSelectedRoleIndex(index);
      setCurrentRole(roles[index]);
      setDataUpdated(false);
    },
    [roles]
  );

  const handleSave = useCallback(() => {
    const roleExists = currentRole?.id !== undefined;
    // const permissionList = currentRole.permissions.flatMap((perm) =>
    //   perm.userpermissions.map((userPerm) => userPerm.id)
    // );

    const permissionList = currentRole?.permissions
      ?.flatMap((perm) => perm.userpermissions?.map((userPerm) => userPerm.id))
      ?.filter((id) => id !== null && id !== undefined);

    const patchPayload = {
      name: currentRole?.name,
      description: currentRole?.description,
      permission_ids: permissionList,
    };
    const postPayload = {
      name: currentRole?.name,
      description: currentRole?.description,
      permission_ids: permissionList,
    };

    // const saveHandler = roleExists ? patchUserRoles : postUserRoles;
    if (roleExists) {
      patchUserRoles(patchPayload, {
        onSuccess: () => {
          setSuccessBarOpen(true);
          setSuccessMessage("Role Updated Successfully!");
          setDataUpdated(false);
          setRoles((prevRoles) =>
            prevRoles.map((role, index) =>
              index === selectedRoleIndex ? currentRole : role
            )
          );
        },
        onError: (error) => {
          if (axios.isAxiosError(error) && error.response) {
            setErrorMessage(
              error?.response?.data?.responseData?.errors?.name
                ? `Role: ${error?.response?.data?.responseData?.errors?.name[0]}`
                : error?.response?.data?.responseData?.errors?.permission_ids
                ? error?.response?.data?.responseData?.errors?.permission_ids[0]
                : error?.response?.data?.message
                ? error?.response?.data?.message
                : "Error in submitting data!"
            );
            setErrorBarOpen(true);
          }
        },
      });
    } else {
      postUserRoles(postPayload, {
        onSuccess: () => {
          setSuccessBarOpen(true);
          setSuccessMessage("Role Created Successfully!");
          setDataUpdated(false);
          setCurrentRole(roles[0]);
          setSelectedRoleIndex(0);
        },
        onError: (error) => {
          if (axios.isAxiosError(error) && error.response) {
            setErrorMessage(
              error?.response?.data?.responseData?.errors?.name
                ? `Role: ${error?.response?.data?.responseData?.errors?.name[0]}`
                : error?.response?.data?.responseData?.errors?.permission_ids
                ? error?.response?.data?.responseData?.errors?.permission_ids[0]
                : error?.response?.data?.message
                ? error?.response?.data?.message
                : "Error in submitting data!"
            );
            setErrorBarOpen(true);
          }
        },
      });
    }
  }, [currentRole, patchUserRoles, postUserRoles, selectedRoleIndex]);

  const handleDiscard = useCallback(() => {
    setDataUpdated(false);
    setCurrentRole(roles[selectedRoleIndex]);
  }, [roles, selectedRoleIndex]);

  const handleDeleteRole = useCallback(() => {
    if (currentRole?.id) {
      deleteUserRoles(currentRole.id, {
        onSuccess: () => {
          setSuccessBarOpen(true);
          setSuccessMessage("Role Deleted Successfully!");
          setOpenConfirmationModal(false);
          // setRoles((prevRoles) =>
          //   prevRoles.filter((_, index) => index !== selectedRoleIndex)
          // );
          // setCurrentRole(
          //   roles[selectedRoleIndex[0]] || null
          // );
          setCurrentRole(roles[0]);
          setSelectedRoleIndex(0);
          refetch();
          UserRoleListRefetch();
        },
        onError: (error) => {
          if (axios.isAxiosError(error) && error.response) {
            setErrorMessage(
              error?.response?.data?.message
                ? error?.response?.data?.message
                : "Error in deleting role!"
            );
            setErrorBarOpen(true);
          }
        },
      });
    }
  }, [currentRole, deleteUserRoles, selectedRoleIndex]);

  return (
    <>
      <SuccessBar
        message={successMessage}
        snackbarOpen={successBarOpen}
        setSnackbarOpen={setSuccessBarOpen}
      />
      <ErrorBar
        message={errorMessage}
        snackbarOpen={errorBarOpen}
        setSnackbarOpen={setErrorBarOpen}
      />
      <Box
        sx={{
          // width: { xs: "100%", md: "110%", lg: "160%", xl: "170%" },
          // maxWidth: "1900px",
          display: "flex",
        }}
      >
        {/* Sidebar with Roles */}
        <Box borderRight="2px solid #ddd" p={2} minWidth="200px">
          <HeaderDesc title="Roles" />
          <Button
            startIcon={<AddIcon />}
            onClick={handleAddRole}
            sx={{ color: theme.palette.primary.main, mt: 1 }}
          >
            Add Role
          </Button>
          <List
            sx={{
              maxHeight: "580px",
              overflow: "auto",
              "&::-webkit-scrollbar": { width: "4px" },
              "&::-webkit-scrollbar-thumb": {
                backgroundColor: theme.palette.grey[300],
                borderRadius: "10px",
              },
            }}
          >
            {roles?.map((role, index) => (
              <MemoizedListItem
                key={role.name}
                role={role}
                index={index}
                selectedRoleIndex={selectedRoleIndex}
                onClick={handleRoleClick}
                theme={theme}
              />
            ))}
          </List>
        </Box>

        {/* Role Assignment Table */}
        <Box flex={2} px={2} mt={2}>
          <HeaderDesc title="Role Assignment" />
          <Paper
            variant="outlined"
            sx={{
              mb: 2,
              p: 1,
              mt: 2,
              bgcolor: "#f5f5f5",
              borderRadius: "5px",
              border: "1px solid #f5f5f5",
            }}
          >
            <Typography
              variant="body2"
              sx={{ color: theme.palette.grey[600], fontWeight: 500 }}
            >
              Role
            </Typography>
            <TextField
              variant="standard"
              value={currentRole?.name || ""}
              onChange={(e) => handleRoleUpdate("name", e.target.value)}
              fullWidth
              sx={{
                bgcolor: "#f5f5f5",
                // fontWeight:800,
                "& .MuiInputBase-input": {
                  fontWeight: 600,
                  color: colorTokens.mainColor[800],
                },
              }}
            />
          </Paper>
          <Paper
            variant="outlined"
            sx={{
              mb: 2,
              p: 1,
              mt: 2,
              bgcolor: "#f5f5f5",
              borderRadius: "5px",
              border: "1px solid #f5f5f5",
            }}
          >
            <Typography
              variant="body2"
              sx={{ color: theme.palette.grey[600], fontWeight: 500 }}
            >
              Description
            </Typography>
            <TextField
              variant="standard"
              multiline
              minRows={1}
              value={currentRole?.description || ""}
              onChange={(e) => handleRoleUpdate("description", e.target.value)}
              fullWidth
              sx={{ bgcolor: "#f5f5f5", wordBreak: "break-all" }}
            />
          </Paper>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Search for Permission"
            onChange={(e) => debouncedSetSearchTerm(e.target.value)}
            autoComplete="off"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            sx={{
              mb: 2,
              bgcolor: "#f5f5f5",
              borderRadius: "50px",
              "& .MuiOutlinedInput-notchedOutline": { border: "none" },
            }}
          />
          <TableContainer
            elevation={0}
            component={Paper}
            sx={{
              borderRadius: "8px",
              border: `2px solid ${theme.palette.grey[300]}`,
              maxHeight: "340px",
              overflow: "auto",
              "&::-webkit-scrollbar": { width: "5px" },
              "&::-webkit-scrollbar-thumb": {
                backgroundColor: theme.palette.grey[300],
                borderRadius: "10px",
              },
            }}
          >
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ p: 1 }}>Permission</TableCell>
                  {allServiceMethods.map((method) => (
                    <TableCell
                      sx={{ p: 1, textAlign: "center" }}
                      key={String(method)}
                    >
                      <Checkbox
                        sx={{ p: 0 }}
                        checked={
                          // Checked if all permissions for this method are checked in currentRole
                          filteredPermissions?.length
                            ? filteredPermissions.every((perm) =>
                                currentRole?.permissions.some(
                                  (rolePerm) =>
                                    rolePerm.id === perm.id &&
                                    rolePerm.userpermissions.some(
                                      (userPerm) => userPerm.service_method === method
                                    )
                                )
                              )
                            : false
                        }
                        // indeterminate={
                        //   // Indeterminate if some but not all permissions for this method are checked
                        //   filteredPermissions?.length
                        //     ? filteredPermissions.some((perm) =>
                        //         currentRole?.permissions.some(
                        //           (rolePerm) =>
                        //             rolePerm.id === perm.id &&
                        //             rolePerm.userpermissions.some(
                        //               (userPerm) => userPerm.service_method === method
                        //             )
                        //         )
                        //       ) &&
                        //       !filteredPermissions.every((perm) =>
                        //         currentRole?.permissions.some(
                        //           (rolePerm) =>
                        //             rolePerm.id === perm.id &&
                        //             rolePerm.userpermissions.some(
                        //               (userPerm) => userPerm.service_method === method
                        //             )
                        //         )
                        //       )
                        //     : false
                        // }
                        onChange={(_, checked) => {
                          // For each permission in filteredPermissions, check/uncheck this method
                          filteredPermissions?.forEach((perm) => {
                            // Only update if the state would change
                            const isChecked = currentRole?.permissions.some(
                              (rolePerm) =>
                                rolePerm.id === perm.id &&
                                rolePerm.userpermissions.some(
                                  (userPerm) => userPerm.service_method === method
                                )
                            );
                            if (checked && !isChecked) {
                              handlePermissionChange(perm.id, method);
                            }
                            if (!checked && isChecked) {
                              handlePermissionChange(perm.id, method);
                            }
                          });
                        }}
                      />
                      {String(method)}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredPermissions?.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={allServiceMethods.length + 1}
                      align="center"
                    >
                      No data found
                    </TableCell>
                  </TableRow>
                ) : 
                allServiceMethods 
                && filteredPermissions
                && currentRole
                && AllPermissionList ? (
                  filteredPermissions.map((perm) => (
                    <MemoizedTableRow
                      key={perm.id}
                      perm={perm}
                      allServiceMethods={allServiceMethods}
                      currentRole={currentRole}
                      AllPermissionList={AllPermissionList}
                      onPermissionChange={handlePermissionChange}
                      theme={theme}
                    />
                  ))
                ) : PermissionListLoading || UserRoleListLoading ? (
                  <TableRow>
                    <TableCell colSpan={allServiceMethods.length + 1} align="center">
                      <CircularProgress size={24} />
                    </TableCell>
                  </TableRow>
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={allServiceMethods.length + 1}
                      align="center"
                    >
                      No Role Created
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Action Buttons */}
          {currentRole && (
          <Box display="flex" justifyContent="space-between">
            <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
              <Button
                variant="outlined"
                onClick={() => {
                  setDataUpdated(true);
                  setCurrentRole((prevRole) => {
                    if (!prevRole) return null;
                    return {
                      ...prevRole,
                      permissions: [],
                    };
                  });
                }}
                sx={{
                  textTransform: "capitalize",
                  color: theme.palette.secondary.main,
                }}
                // disabled={!dataUpdated}
              >
                Remove All Permissions
              </Button>
              <Button
                variant="outlined"
                color="error"
                onClick={() => setOpenConfirmationModal(true)}
                sx={{ textTransform: "capitalize" }}
              >
                Delete Role
              </Button>
            </Box>

            <Box display="flex" justifyContent="flex-end" mt={2} gap={1}>
              <Button
                variant="outlined"
                onClick={handleDiscard}
                sx={{
                  textTransform: "capitalize",
                  color: theme.palette.secondary.main,
                }}
                disabled={!dataUpdated}
              >
                Discard Changes
              </Button>
              <Button
                variant="contained"
                onClick={handleSave}
                sx={{
                  textTransform: "capitalize",
                  width: "100px",
                  bgcolor: theme.palette.primary.main,
                  "&:hover": { bgcolor: theme.palette.primary.pureColor },
                }}
                disabled={!dataUpdated || postPending || patchPending}
              >
                Save{" "}
                {(patchPending || postPending) && (
                  <CircularProgress
                    size={20}
                    sx={{ color: theme.palette.primary.mediumColor, ml: 1 }}
                  />
                )}
              </Button>
            </Box>
          </Box>
          )}

        </Box>
      </Box>

      <ConfirmationModal
        open={openConfirmationModal}
        setOpen={setOpenConfirmationModal}
        title="Delete Role"
        message={`Are you sure you want to delete this ${currentRole?.name} role?`}
        bTitle1="Cancel"
        bTitle2="Delete"
        onClick={handleDeleteRole}
        loading={isPending}
        disable={isPending}
      />
    </>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export default React.memo(RoleAssignment);
