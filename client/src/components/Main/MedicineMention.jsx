import React, { useState, useEffect, useRef } from 'react';
import { Paper, List, ListItem, ListItemText, Popper, ClickAwayListener } from '@mui/material';
import axios from 'axios';

const MedicineMention = ({ anchorEl, searchTerm, onSelect, onClose }) => {
    const [medicines, setMedicines] = useState([]);
    const [loading, setLoading] = useState(false);
  
    useEffect(() => {
      const fetchMedicines = async () => {
        try {
          setLoading(true);
          const url = searchTerm.length > 0 
            ? `http://localhost:8080/api/marketplace?search=${searchTerm}`
            : 'http://localhost:8080/api/marketplace';
          const response = await axios.get(url);
          setMedicines(response.data);
        } catch (error) {
          console.error('Error fetching medicines:', error);
        } finally {
          setLoading(false);
        }
      };
  
      fetchMedicines();
    }, [searchTerm]);
  
    if (!anchorEl) return null;
  
    return (
      <Popper 
        open={Boolean(anchorEl)} 
        anchorEl={anchorEl} 
        placement="bottom-start"
        style={{ zIndex: 9999 }} // Ensure it appears above other elements
      >
        <ClickAwayListener onClickAway={onClose}>
          <Paper 
            elevation={8} 
            sx={{ 
              width: 300, 
              maxHeight: 300, 
              overflow: 'auto',
              backgroundColor: 'background.paper'
            }}
          >
            {loading ? (
              <ListItem>
                <ListItemText primary="Loading medicines..." />
              </ListItem>
            ) : medicines.length === 0 ? (
              <ListItem>
                <ListItemText primary="No medicines found" />
              </ListItem>
            ) : (
              <List dense>
                {medicines.map((medicine) => (
                  // In the MedicineMention component, update the ListItem onClick:
<ListItem 
  key={medicine._id} 
  button 
  onClick={() => {
    onSelect(medicine.Name);
  }}
  sx={{
    '&:hover': {
      backgroundColor: 'action.hover'
    }
  }}
>
  <ListItemText 
    primary={medicine.Name} 
    primaryTypographyProps={{ noWrap: true }}
  />
</ListItem>
                ))}
              </List>
            )}
          </Paper>
        </ClickAwayListener>
      </Popper>
    );
  };

export default MedicineMention;