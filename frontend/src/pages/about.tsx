import React, { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Container,
  Typography,
  Link as MuiLink, // Renamed to avoid conflict with Next.js Link
} from '@mui/material';
import Link from 'next/link';
import Footer from '../components/Footer'; // Ensure this path is correct


const AboutPage = () => {
  const [expanded, setExpanded] = useState(true);
  const [hoveredButton, setHoveredButton] = useState<string | null>(null);

  const handleMouseEnter = (buttonName: string) => {
    setHoveredButton(buttonName);
  };
  const handleMouseLeave = () => {
    setHoveredButton(null);
  };

  const headerSx = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    bgcolor: 'rgba(255, 255, 255, 0.1)',
    p: 2,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  };

  const navLinkSx = (isHovered: boolean) => ({
    color: isHovered ? 'orange' : 'white',
    textDecoration: 'underline',
    fontSize: '1rem',
    cursor: 'pointer',
    transition: 'color 0.2s ease',
  });


  const cardSx = {
    borderRadius: 2,
    p: 1,
    transition: 'all 0.3s ease',
    '&:hover': {
      transform: 'scale(1.02)'
    },
  };

  const cards = [
    {
      icon: '⚖️',
      title: 'Accuracy',
      description: (
        <Box>
          <Typography variant="subtitle1" color="secondary">
            Databricks Assistant
          </Typography>
          <ul style={{ paddingLeft: '1.5em' }}>
            <li>Uses advanced machine learning and LLMs.</li>
            <li>Often provides accurate translations for simple to moderately complex queries.</li>
            <li>Struggles with deeply nested logic or less-common SQL features.</li>
          </ul>

          <Typography variant="subtitle1" color="secondary" sx={{ mt: 2 }}>
            Our SQL Converter
          </Typography>
          <ul style={{ paddingLeft: '1.5em' }}>
            <li>Rules-based with custom logic for edge cases.</li>
            <li>Maintains accuracy for both standard and complex queries.</li>
          </ul>
        </Box>
      ),
    },
    {
      icon: '⚡',
      title: 'Performance',
      description: (
        <Box>
          <Typography variant="subtitle1" color="secondary" >
            Databricks Assistant
          </Typography>
          <ul style={{ paddingLeft: '1.5em' }}>
            <li>Response time depends on model load and complexity.</li>
            <li>For large queries (e.g., 500+ lines), response time can exceed 5 – 10 minutes.</li>
            <li>Often needs to be run multiple times to get accurate results.</li>
          </ul>

          <Typography variant="subtitle1" color="secondary" sx={{ mt: 2 }}>
            Our SQL Converter
          </Typography>
          <ul style={{ paddingLeft: '1.5em' }}>
            <li>Lightweight and fast.</li>
            <li>For large queries (e.g., 500+ lines), response time can exceed 1 – 2 minutes.</li>
            <li>Efficiently handles large queries.</li>
          </ul>
        </Box>
      ),
    },
    {
      icon: '✨',
      title: 'Flexibility',
      description: (
        <Box>
          <Typography variant="subtitle1" color="secondary">
            Databricks Assistant
          </Typography>
          <ul style={{ paddingLeft: '1.5em' }}>
            <li>Requires well-crafted and specific prompts.</li>
            <li>Creating prompts for various query types (INSERT, UPDATE, ALTER, JOIN, etc.) is difficult.</li>
            <li>Prompts often become too rigid, reducing adaptability.</li>
            <li>Premium-only access limits adoption by startups.</li>
          </ul>

          <Typography variant="subtitle1" color="secondary" sx={{ mt: 2 }}>
            Our SQL Converter
          </Typography>
          <ul style={{ paddingLeft: '1.5em' }}>
            <li>Quickly converts T-SQL to Databricks SQL ~90 % accurately.</li>
            <li>No complex prompt needed—just upload and convert.</li>
          </ul>
        </Box>
      ),
    }
  ];

  const previewText =
    'Databricks Assistant, while powerful, shows several limitations when converting T-SQL to Databricks SQL…';

  const limitations = [
    `Requires precise and time-consuming prompt crafting for each query type like INSERT, UPDATE, JOIN, ALTER.`,
    `Many Microsoft SQL Server features are unsupported: system stored procedures, variable declarations, transactions, TRY...CATCH, metadata functions.`,
    `Large queries (500+ lines) take 5-10+ minutes and often require multiple iterations for correct output.`,
    `Lacks prompt reusability and efficient responsibility handling.`,
    `Rigid prompts reduce adaptability to different use cases.`,
    `Available only to premium-tier users, limiting access for startups.`,
    `Direct SQL script migration (e.g., from MySQL) is unreliable and often leads to compatibility issues.`,
  ];
  const processChild = (child: React.ReactNode): React.ReactNode => {
    if (typeof child === 'string') {
      return child
        .replace('Our SQL Converter', '<strong>Our SQL Converter</strong>')
        .replace('Databricks Assistant', '<strong>Databricks Assistant</strong>');
    } else if (React.isValidElement(child) && child.props.children) {
      return React.cloneElement<typeof child>(
        child as React.ReactElement,
        { children: React.Children.map(child.props.children, processChild) }
      );
    }
    return child;
  };

  return (
    <Box sx={{ bgcolor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', fontFamily: 'inherit, Time new Roman' }}>
      {/* Header */}
      <Box
        component="header"
        sx={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          bgcolor: 'rgba(255, 255, 255, 0.1)',
          p: 2,
          zIndex: 10,
        }}
      >
        {/* Left: Logo */}
        <Link href="/" passHref>
          <Box component="a" sx={{ display: 'flex', alignItems: 'center' }}>
            <img
              src="/sqlmigrater/altysys_logo.png"
              alt="Altysys Logo"
              style={{ height: '2.5rem' }}
            />
          </Box>
        </Link>

        {/* Center: Title */}
        <Box
          sx={{
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%)',
            textAlign: 'center',
          }}
        >
          <Typography variant="h5" color="white" fontWeight="bold">
            SQL Migrator
          </Typography>
          <Typography fontSize="20px" color="white">
            AI-Powered SQL Dialect Converter for Databricks
          </Typography>
        </Box>

        {/* Right: Navigation */}
        <Box sx={{ display: 'flex', gap: '1rem' }}>
          <Link href="/about" passHref>
            <Box
              component="a"
              sx={navLinkSx(hoveredButton === 'about')}
              onMouseEnter={() => handleMouseEnter('about')}
              onMouseLeave={handleMouseLeave}
            >
              About
            </Box>
          </Link>
          <Box
            component="a"
            href="https://altysys.com/contact-us/"
            target="_blank"
            rel="noopener noreferrer"
            sx={navLinkSx(hoveredButton === 'contact')}
            onMouseEnter={() => handleMouseEnter('contact')}
            onMouseLeave={handleMouseLeave}
          >
            Contact Us
          </Box>
        </Box>
      </Box>


      {/* Hero Banner */}
      <Box sx={{ pt: 4, textAlign: 'center', bgcolor: 'linear-gradient(to right, #dbeafe, #e0f2fe)', color: 'white' }}>
        <Typography variant="h3" fontWeight="bold" gutterBottom>Experience Seamless SQL Migration</Typography>
        <Typography variant="h6">SQL Dialect Converter — From Input to Output in One Click</Typography>
      </Box>

      <Container maxWidth="md" sx={{ py: 8, color: 'white' }}>
        {/* Objective */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            🎯 Our Objective
          </Typography>
          <Typography variant="body1" paragraph sx={{ color: 'white' }}>
            We aim to provide a clear comparison of SQL conversion capabilities between Databricks Assistant and our SQL Converter across three key criteria.
          </Typography>
        </Box>

        {/* Limitations */}
        <Box sx={{ backgroundColor: 'white', p: 2, borderRadius: 2, boxShadow: 3, mt: 4 }}>
          <Typography variant="h5" fontWeight="bold" align="center" gutterBottom color="black">
            ⚠️ Key Limitations of Databricks Assistant
          </Typography>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: '1fr', // Always single column
              gap: 0,
              mt: 4,
            }}
          >
            {limitations.map((text, idx) => (
              <Card
                key={idx}
                elevation={0}
                sx={{
                  backgroundColor: '#f9fafb',
                  borderRadius: 2,
                  // p: 1.5, // reduce padding
                  color: '#1e293b',
                  // width: '90%', // smaller width
                  // maxWidth: 600, // optional max width for better control
                  height: '80%',
                  // mx: 'auto', // center horizontally
                  boxShadow:
                    '0 2px 10px rgba(0, 120, 255, 0.3), 0 0 10px rgba(255, 0, 255, 0.15)',
                  transition: 'transform 0.2s ease, box-shadow 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow:
                      '0 6px 25px rgba(0, 120, 255, 0.4), 0 0 14px rgba(255, 0, 255, 0.2)',
                  },
                }}
              >
                <CardContent sx={{ py: 1, px: 1.5 }}> {/* tighter content */}
                  <Typography variant="body2" sx={{ fontSize: '0.80rem' }}>
                    <strong>{idx + 1}.</strong> {text}
                  </Typography>
                </CardContent>
              </Card>
            ))}

          </Box>
        </Box>
      </Container>

      {/* Cards Section */}
      <Container maxWidth="md" sx={{ mt: 6 }}>
        <Box sx={{ bgcolor: '#ffffff', p: 4, borderRadius: 3, boxShadow: 2 }}>
          <Typography variant="h5" fontWeight="bold" align="center" gutterBottom color="black">
            ✔️ Key Advantages of Our SQL Migrator
          </Typography>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' },
              gap: 4,
              mt: 4,
            }}
          >
            {cards.map((item, idx) => (
              <Card
                key={idx}
                elevation={0}
                sx={{
                  borderRadius: 2,
                  boxShadow:
                    '0 2px 10px rgba(0, 120, 255, 0.3), 0 0 10px rgba(255, 0, 255, 0.15)', // blue + magenta glow
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow:
                      '0 6px 25px rgba(0, 120, 255, 0.4), 0 0 14px rgba(255, 0, 255, 0.2)', // brighter on hover
                  },
                }}
              >
                <CardHeader
                  title={
                    <Typography variant="h6" color="primary" align="center">
                      {item.icon} {item.title}
                    </Typography>
                  }
                />
                <CardContent sx={{ textAlign: 'left', fontSize: '0.75rem' }}>
                  {item.description}
                </CardContent>
              </Card>
            ))}
          </Box>
        </Box>
      </Container>

      {/* Solution */}
      <Container maxWidth="md" sx={{ mt: 6 }}>
        {/* <Box sx={{ bgcolor: '#ffffff', p: 4, borderRadius: 3, boxShadow: 2 }}> */}
          <Box sx={{ backgroundColor: 'white', p: 4, borderRadius: 2, boxShadow: 3, maxWidth: '950px', width: '100%' }}>
            <Typography variant="h4" fontWeight="bold" align="center" gutterBottom color="black" >
              ✨ Solution
            </Typography>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' },
                gap: 3,
                mt: 4,
              }}
            >
              {/* Card 1: Introduction */}
              <Card
                elevation={0}
                sx={{
                  backgroundColor: '#f9fafb',
                  borderRadius: 2,
                  p: 2,
                  boxShadow:
                    '0 2px 10px rgba(0, 120, 255, 0.3), 0 0 10px rgba(255, 0, 255, 0.15)', // blue + magenta glow
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow:
                      '0 6px 25px rgba(0, 120, 255, 0.4), 0 0 14px rgba(255, 0, 255, 0.2)', // brighter on hover
                  },
                }}
              >
                <CardContent>
                  <Typography variant="h6" gutterBottom >
                    ⚙️ What We Built
                  </Typography>
                  <Typography variant="body2" sx={{ fontSize: '0.80rem' }}>
                    We developed a <strong>custom SQL Converter</strong> to automatically transform T-SQL into Databricks SQL with ease and accuracy.
                  </Typography>
                </CardContent>
              </Card>

              {/* Card 2: Features */}
              <Card
                elevation={0}
                sx={{
                  backgroundColor: '#f9fafb',
                  borderRadius: 2,
                  p: 2,
                  boxShadow:
                    '0 2px 10px rgba(0, 120, 255, 0.3), 0 0 10px rgba(255, 0, 255, 0.15)', // blue + magenta glow
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow:
                      '0 6px 25px rgba(0, 120, 255, 0.4), 0 0 14px rgba(255, 0, 255, 0.2)', // brighter on hover
                  },
                }}
              >
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    🧩 Key Capabilities
                  </Typography>
                  <ul style={{ paddingLeft: '1.2em', margin: 0, fontSize: '0.80rem' }}>
                    <li>Fast, reliable, accurate conversion.</li>
                    <li>Supports INSERT, UPDATE, JOIN, ALTER, and more.</li>
                    <li>Solves Databricks Assistant limitations effectively.</li>
                  </ul>
                </CardContent>
              </Card>

              {/* Card 3: Business Impact */}
              <Card
                elevation={0}
                sx={{
                  backgroundColor: '#f9fafb',
                  borderRadius: 2,
                  p: 2,
                  boxShadow:
                    '0 2px 10px rgba(0, 120, 255, 0.3), 0 0 10px rgba(255, 0, 255, 0.15)', // blue + magenta glow
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow:
                      '0 6px 25px rgba(0, 120, 255, 0.4), 0 0 14px rgba(255, 0, 255, 0.2)', // brighter on hover
                  },
                }}
              >
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    🚀 Why It Matters
                  </Typography>
                  <Typography variant="body2" sx={{ fontSize: '0.80rem' }}>
                    Enables fast, efficient, and reliable migration from T-SQL to Databricks SQL — perfect for modernizing enterprise data platforms.
                  </Typography>
                </CardContent>
              </Card>
            </Box>
          </Box>
        {/* </Box> */}
      </Container>

      {/* Back to Home */}
      <Box textAlign="center" mt={8} mb={4}>
        <Link href="/" passHref>
          <Button
            variant="contained"
            size="large"
            sx={{
              background: 'linear-gradient(90deg, #6366f1, #8b5cf6)',
              color: 'white',
              px: 4,
              py: 1.5,
              fontSize: '1rem',
              fontWeight: 'bold',
              borderRadius: '50px',
              boxShadow: '0 4px 12px rgba(139, 92, 246, 0.5)',
              textTransform: 'none',
              transition: 'all 0.3s ease-in-out',
              '&:hover': {
                background: 'linear-gradient(90deg, #7c3aed, #4f46e5)',
                boxShadow: '0 6px 20px rgba(124, 58, 237, 0.6)',
                transform: 'scale(1.05)',
              },
            }}
          >
            🏠 Back to Home
          </Button>
        </Link>
      </Box>
      <Footer /> {/* Using the imported Footer component */}
    </Box>
  );
};

export default AboutPage;